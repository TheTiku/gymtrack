import { useEffect, useRef, useState } from 'react'
import { ChartLine, ChevronRight, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { sessionsOf, useWorkouts } from '@/features/workout/model'
import { SetSummary } from '@/features/workout/SetSummary'
import { Sheet } from '@/ui/Sheet'
import type { ExerciseDetails } from './details'
import { difficultyOf, similarTo, EQUIPMENT, MUSCLES, type Exercise } from './catalog'
import { BodyMap } from './BodyMap'
import { ExerciseFigures, ExerciseThumb } from './ExerciseImage'

export function ExerciseSheet({ exercise, onClose }: { exercise: Exercise | null; onClose: () => void }) {
  // Al tocar uno parecido se ve en la misma hoja.
  const [other, setOther] = useState<Exercise | null>(null)
  useEffect(() => setOther(null), [exercise])
  const shown = exercise && (other ?? exercise)
  return (
    <Sheet open={exercise !== null} title={shown?.name ?? ''} onClose={onClose}>
      {shown && <Details key={shown.id} exercise={shown} onShow={setOther} />}
    </Sheet>
  )
}

function Details({ exercise, onShow }: { exercise: Exercise; onShow: (exercise: Exercise) => void }) {
  const top = useRef<HTMLDivElement>(null)
  // Con llaves: scrollTo devuelve una promesa en navegadores recientes.
  useEffect(() => {
    top.current?.closest('dialog')?.scrollTo(0, 0)
  }, [])
  const { owner, profile } = useAccount()
  const last = sessionsOf(exercise.id, useWorkouts(owner) ?? [])[0]
  const rows = [
    ['Trabaja sobre todo', MUSCLES[exercise.primary]],
    ['También trabaja', exercise.secondary.map((m) => MUSCLES[m]).join(', ') || 'Nada más'],
    ['Material', EQUIPMENT[exercise.equipment]],
    ['Dificultad', difficultyOf(exercise)],
  ]
  return (
    <>
      <div ref={top} />
      <ExerciseFigures id={exercise.id} name={exercise.name} />
      <HowTo id={exercise.id} />
      {exercise.primary !== 'cardio' && (
        <BodyMap
          className="mt-6 h-52"
          levels={{ ...Object.fromEntries(exercise.secondary.map((m) => [m, 0.1])), [exercise.primary]: 1 }}
          label={`Músculos que trabaja: ${[exercise.primary, ...exercise.secondary].map((m) => MUSCLES[m].toLowerCase()).join(', ')}`}
        />
      )}
      <dl className="mt-4 divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 py-3">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-6 py-3">
          <dt className="shrink-0 text-muted">La última vez</dt>
          <dd className="text-right">{last ? <SetSummary sets={last} units={profile.units} id={exercise.id} /> : 'Aún no lo has hecho'}</dd>
        </div>
      </dl>
      {last && (
        <Link to={`/progreso/${exercise.id}`} className="flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-raised font-semibold">
          <ChartLine size={20} aria-hidden />
          Ver progreso
        </Link>
      )}
      <h3 className="mt-6 font-semibold">Ejercicios parecidos</h3>
      <ul className="divide-y divide-line">
        {similarTo(exercise).map((e) => (
          <li key={e.id}>
            <button type="button" onClick={() => onShow(e)} className="flex min-h-16 w-full items-center gap-3 py-2 text-left">
              <ExerciseThumb id={e.id} className="size-12" />
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-medium">{e.name}</span>
                <span className="block text-sm text-muted">{EQUIPMENT[e.equipment]}</span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Pasos y errores. Los textos se descargan la primera vez que se abre una ficha. */
function HowTo({ id }: { id: string }) {
  const [details, setDetails] = useState<ExerciseDetails | 'error' | null>(null)
  useEffect(() => {
    let current = true
    import('./details').then(
      ({ getDetails }) => current && setDetails(getDetails(id)),
      () => current && setDetails('error'),
    )
    return () => void (current = false)
  }, [id])

  if (details === 'error')
    return <p className="mt-4 text-muted">No se ha podido cargar la descripción. Vuelve a intentarlo con conexión.</p>
  if (!details || details.steps.length === 0) return null
  return (
    <>
      <h3 className="mt-5 mb-2 font-semibold">Cómo se hace</h3>
      <ol className="space-y-2.5">
        {details.steps.map((step, i) => (
          <li key={i} className="flex gap-3">
            <span className="w-5 shrink-0 font-mono font-bold text-accent-ink">{i + 1}</span>
            <span className="text-pretty">{step}</span>
          </li>
        ))}
      </ol>
      <h3 className="mt-6 mb-2 font-semibold">Errores comunes</h3>
      <ul className="space-y-2.5">
        {details.mistakes.map((mistake, i) => (
          <li key={i} className="flex gap-3">
            <X size={20} className="mt-0.5 shrink-0 text-danger" aria-hidden />
            <span className="text-pretty">{mistake}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
