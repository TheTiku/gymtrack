import { Play } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { useWorkouts } from '@/features/workout/model'
import { useDraft } from '@/features/workout/session'
import { StartButton } from '@/features/workout/StartButton'
import { dayKey } from '@/lib/time'
import { Button } from '@/ui/Button'
import { nextRoutineDay, useRoutines } from './model'
import { useStartDay } from './useStartDay'

const card = 'rounded-3xl bg-surface p-5'

/** Qué toca hoy y un solo botón grande para empezar. Sin nada que toque, invita a elegir rutina salvo con `quiet`. */
export function NextWorkout({ quiet }: { quiet?: boolean }) {
  const { owner } = useAccount()
  const routines = useRoutines(owner)
  const workouts = useWorkouts(owner)
  const draft = useDraft()
  const startDay = useStartDay()
  const navigate = useNavigate()
  if (!routines || !workouts) return null

  const next = nextRoutineDay(routines, workouts)
  if (draft)
    return (
      <section className={card}>
        <h2 className="mb-4 text-2xl font-bold">Tienes un entreno a medias</h2>
        <StartButton />
      </section>
    )
  if (!next)
    return quiet ? null : (
      <section className={card}>
        <h2 className="text-2xl font-bold">¿Empezamos?</h2>
        <p className="mt-1 mb-4 text-pretty text-muted">Elige una rutina y la app te dirá qué hacer cada día.</p>
        <Button className="min-h-16! text-xl" onClick={() => navigate('/entrenar')}>
          Elegir rutina
        </Button>
        <div className="mt-3">
          <StartButton secondary />
        </div>
      </section>
    )

  const { routine, day } = next
  const count = day.exercises.length
  const trainedToday = workouts.some((w) => dayKey(w.startedAt) === dayKey(Date.now()))
  return (
    <section className={card}>
      <p className="text-muted">{trainedToday ? 'Próximo entreno' : 'Hoy toca'}</p>
      <h2 className="text-3xl font-bold tracking-tight text-balance break-words hyphens-auto">{day.name}</h2>
      <Button className="mt-4 min-h-16! text-xl" onClick={() => startDay(routine.id, day)}>
        <Play size={22} fill="currentColor" aria-hidden />
        Empezar
      </Button>
      <Link to={`/rutina/${routine.id}`} className="-mb-2 mt-1 flex min-h-12 items-center justify-center font-medium">
        {count === 1 ? 'Ver el ejercicio' : `Ver los ${count} ejercicios`}
      </Link>
    </section>
  )
}
