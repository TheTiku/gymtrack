import { useState } from 'react'
import { ChartLine, ChevronRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { getExercise, MEASURE, measureOf } from '@/features/exercises/catalog'
import { useWorkouts } from '@/features/workout/model'
import { formatRecord, recordLabel, type RecordKind } from '@/features/workout/records'
import { SetSummary } from '@/features/workout/SetSummary'
import { shortDate } from '@/lib/time'
import { formatNumber, fromKg } from '@/lib/units'
import { Button } from '@/ui/Button'
import { LineChart } from '@/ui/LineChart'
import { BackButton, EmptyState } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'
import { useRange } from './range'
import { bestEver, exerciseSessions } from './stats'

const KINDS: { value: RecordKind; label: string }[] = [
  { value: 'peso', label: 'Peso' },
  { value: 'reps', label: 'Repeticiones' },
  { value: '1rm', label: 'Máximo' },
  { value: 'volumen', label: 'Total' },
]
const FIRST_SESSIONS = 10

export function ExerciseProgressScreen() {
  const { owner, profile } = useAccount()
  const { units } = profile
  const id = useParams().id ?? ''
  const workouts = useWorkouts(owner)
  const [chosen, setChosen] = useState<RecordKind | null>(null)
  const [showAll, setShowAll] = useState(false)
  const sessions = exerciseSessions(id, workouts ?? [])
  const { inRange, control } = useRange(sessions[0]?.at)
  if (!workouts) return null

  // Sin peso no hay 1RM ni volumen: solo se ofrecen las medidas con datos.
  const kinds = KINDS.filter(({ value }) => (profile.expert || value === 'peso' || value === 'reps') && sessions.some((s) => s.best[value]))
  const kind = kinds.find((k) => k.value === chosen)?.value ?? kinds[0]?.value ?? 'reps'
  const points = sessions.filter(inRange).flatMap((s) => {
    const value = s.best[kind]?.value
    return value ? [{ at: s.at, value: kind === 'reps' ? value : fromKg(value, units) }] : []
  })
  const { word, short } = MEASURE[measureOf(id)]
  const digits = kind === 'volumen' ? 0 : 1
  const format = (value: number) =>
    `${formatNumber(Number(value.toFixed(digits)))} ${kind === 'reps' ? short : units}`
  const newestFirst = sessions.toReversed()

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to="/progreso?ver=records" />
      <h1 className="mt-1 mb-5 text-2xl font-bold tracking-tight text-balance">{getExercise(id).name}</h1>
      {sessions.length === 0 ? (
        <EmptyState icon={ChartLine} title="Aún no lo has hecho">
          Su evolución aparecerá aquí cuando lo incluyas en un entreno.
        </EmptyState>
      ) : (
        <div className="space-y-7">
          {sessions.length === 1 ? (
            <p className="text-pretty text-muted">Cuando lo repitas verás aquí si mejoras.</p>
          ) : (
            <section className="space-y-3">
              {control}
              {kinds.length > 1 && <Segmented label="Medida" hideLabel value={kind} onChange={setChosen} options={kinds.map((k) => (k.value === 'reps' ? { ...k, label: word[0]!.toUpperCase() + word.slice(1) } : k))} />}
              <div className="rounded-2xl bg-surface p-4">
                <h2 className="mb-3 font-semibold">{kind === 'volumen' ? 'Peso total de cada día' : recordLabel(kind, id)}</h2>
                {points.length > 0 ? (
                  <LineChart label={recordLabel(kind, id)} points={points} format={format} />
                ) : (
                  <p className="py-6 text-pretty text-muted">No hay datos en este periodo. Prueba con uno más largo.</p>
                )}
                {points.length === 1 && <p className="mt-2 text-sm text-muted">Con un entreno más verás la evolución.</p>}
                {kind === '1rm' && points.length > 0 && (
                  <p className="mt-2 text-sm text-pretty text-muted">
                    Lo máximo que podrías levantar una vez, calculado con tus series de 12 repeticiones o menos.
                  </p>
                )}
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-1 text-lg font-semibold">Récords personales</h2>
            <dl className="divide-y divide-line">
              {kinds.map(({ value }) => {
                const best = bestEver(sessions, value)!
                return (
                  <div key={value} className="flex min-h-14 items-center justify-between gap-4 py-2">
                    <dt>
                      <span className="block font-medium">{recordLabel(value, id)}</span>
                      <span className="block text-sm text-muted">{shortDate(best.at)}</span>
                    </dt>
                    <dd className="text-right font-mono font-bold">{formatRecord({ kind: value, ...best }, units, id)}</dd>
                  </div>
                )
              })}
            </dl>
          </section>

          <section>
            <h2 className="mb-1 text-lg font-semibold">Entrenos</h2>
            <ul className="divide-y divide-line">
              {(showAll ? newestFirst : newestFirst.slice(0, FIRST_SESSIONS)).map((s) => (
                <li key={s.workoutId}>
                  <Link to={`/historial/${s.workoutId}`} className="flex min-h-14 items-center gap-3 py-2">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-muted">{shortDate(s.at)}</span>
                      <SetSummary sets={s.sets} units={units} id={id} />
                    </span>
                    <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            {!showAll && sessions.length > FIRST_SESSIONS && (
              <Button variant="secondary" className="mt-3" onClick={() => setShowAll(true)}>
                Ver los {sessions.length} entrenos
              </Button>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
