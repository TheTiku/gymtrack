import { useEffect, useState } from 'react'
import { ChartLine, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { sessionsOf, useWorkouts } from '@/features/workout/model'
import { SetSummary } from '@/features/workout/SetSummary'
import { Sheet } from '@/ui/Sheet'
import type { ExerciseDetails } from './details'
import { EQUIPMENT, MUSCLES, type Exercise } from './catalog'
import { ExerciseFigures } from './ExerciseImage'

export function ExerciseSheet({ exercise, onClose }: { exercise: Exercise | null; onClose: () => void }) {
  return (
    <Sheet open={exercise !== null} title={exercise?.name ?? ''} onClose={onClose}>
      {exercise && <Details exercise={exercise} />}
    </Sheet>
  )
}

function Details({ exercise }: { exercise: Exercise }) {
  const { owner, profile } = useAccount()
  const last = sessionsOf(exercise.id, useWorkouts(owner) ?? [])[0]
  const rows = [
    ['Músculo principal', MUSCLES[exercise.primary]],
    ['Músculos secundarios', exercise.secondary.map((m) => MUSCLES[m]).join(', ') || 'Ninguno'],
    ['Equipamiento', EQUIPMENT[exercise.equipment]],
  ]
  return (
    <>
      <ExerciseFigures id={exercise.id} name={exercise.name} />
      <dl className="mt-4 divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 py-3">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-6 py-3">
          <dt className="shrink-0 text-muted">La última vez</dt>
          <dd className="text-right">{last ? <SetSummary sets={last} units={profile.units} /> : 'Aún no lo has hecho'}</dd>
        </div>
      </dl>
      {last && (
        <Link to={`/progreso/${exercise.id}`} className="flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-raised font-semibold">
          <ChartLine size={20} aria-hidden />
          Ver progreso
        </Link>
      )}
      <HowTo id={exercise.id} />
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
