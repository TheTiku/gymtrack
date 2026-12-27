import { useMemo } from 'react'
import { CalendarDays, Share2, TrendingUp } from 'lucide-react'
import { Navigate, useParams } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { getExercise } from '@/features/exercises/catalog'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { useWorkouts } from '@/features/workout/model'
import { duration } from '@/lib/time'
import { formatVolume } from '@/lib/units'
import { showBanner } from '@/ui/Banner'
import { Button } from '@/ui/Button'
import { BackButton, EmptyState } from '@/ui/Page'
import { improvementText, monthKey, monthName, monthSummary, previousMonth } from './month'

/** Los minutos sobran cuando ya se cuentan muchas horas. */
const longDuration = (ms: number) => (ms >= 10 * 3_600_000 ? `${Math.round(ms / 3_600_000)} h` : duration(ms))

/** Lo que se ha mejorado en un mes, para verlo y compartirlo. */
export default function MonthScreen() {
  const { month = '' } = useParams()
  const { owner, profile } = useAccount()
  const { units } = profile
  const workouts = useWorkouts(owner)
  const valid = /^\d{4}-(0[1-9]|1[0-2])$/.test(month)
  const summary = useMemo(() => (valid && workouts ? monthSummary(workouts, month) : null), [workouts, month, valid])
  if (!valid) return <Navigate to="/progreso" replace />
  if (!workouts) return null

  const name = monthName(month)
  const title = `Tu mes de ${name}`
  const page = 'enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12'
  if (!summary)
    return (
      <main className={page}>
        <BackButton to="/progreso" />
        <h1 className="mt-1 mb-5 text-2xl font-bold tracking-tight text-balance">{title}</h1>
        <EmptyState icon={CalendarDays} title="Sin entrenos este mes">
          Cuando guardes uno, verás aquí lo que has mejorado.
        </EmptyState>
      </main>
    )

  const { improvements, moreThanBefore } = summary
  const stats: [string, string][] = [
    [summary.workouts === 1 ? 'Entreno' : 'Entrenos', String(summary.workouts)],
    ['Tiempo', longDuration(summary.ms)],
    ...(summary.volume > 0 ? [['Peso total', formatVolume(summary.volume, units)] as [string, string]] : []),
  ]
  const count = improvements.length
  const headline = `Has mejorado en ${count} ${count === 1 ? 'ejercicio' : 'ejercicios'}`
  const more = moreThanBefore && `${moreThanBefore} ${moreThanBefore === 1 ? 'entreno' : 'entrenos'} más que en ${monthName(previousMonth(month))}`
  const running = month === monthKey(Date.now())

  const share = () =>
    void import('@/features/history/shareImage')
      .then(({ shareImage }) =>
        shareImage(
          {
            title: title.replace('Tu', 'Mi'),
            date: running ? 'Lo que llevo de mes' : 'Resumen del mes',
            stats,
            lines: improvements.map((i) => [getExercise(i.exerciseId).name, improvementText(i, units)]),
            // La imagen habla en primera persona: la manda quien ha entrenado.
            ...(count > 0 ? { highlight: headline.replace('Has', 'He') } : more && { highlight: more }),
          },
          `mes-${month}-gymtrack.png`,
        ),
      )
      .catch(() => showBanner({ icon: 'rest', title: 'No se ha podido crear la imagen', text: 'Vuelve a intentarlo.' }))

  return (
    <main className={page}>
      <BackButton to="/progreso" />
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-balance">{title}</h1>
      {running && <p className="mt-1 text-muted">El mes sigue: esto es lo que llevas.</p>}

      <dl className="mt-5 grid auto-cols-fr grid-flow-col divide-x divide-line rounded-2xl bg-surface py-4 text-center">
        {stats.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col-reverse px-1">
            <dt className="text-[min(0.875rem,4.4vw)] text-muted">{label}</dt>
            <dd className="font-mono text-[min(1rem,4.2vw)] font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      {more && (
        <p className="mt-3 flex items-center justify-center gap-2 text-center font-semibold text-accent-ink">
          <TrendingUp size={20} className="shrink-0" aria-hidden />
          {more}
        </p>
      )}

      <Button className="mt-4 min-h-14! text-lg" onClick={share}>
        <Share2 size={22} aria-hidden />
        Compartir
      </Button>

      <section className="mt-7">
        <h2 className="mb-2 text-lg font-semibold text-balance">{count > 0 ? headline : 'Tus ejercicios'}</h2>
        {count > 0 ? (
          <ul className="divide-y divide-line rounded-2xl bg-surface px-4">
            {improvements.map((i) => (
              <li key={i.exerciseId} className="flex items-center gap-3 py-3">
                <ExerciseThumb id={i.exerciseId} className="size-12" />
                <span className="min-w-0 flex-1 break-words hyphens-auto">
                  <span className="block text-[min(1rem,5.3vw)] leading-snug font-medium">{getExercise(i.exerciseId).name}</span>
                  <span className="block text-[min(1rem,5.3vw)] font-semibold text-accent-ink">{improvementText(i, units)}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-pretty text-muted">
            {running
              ? 'Cuando superes el peso o las repeticiones de antes, lo verás aquí.'
              : !summary.comparable
                ? 'Fue tu primera vez con estos ejercicios. Desde aquí se mide lo que mejoras.'
                : 'No superaste tus marcas, pero entrenar y mantenerlas también cuenta.'}
          </p>
        )}
      </section>
    </main>
  )
}
