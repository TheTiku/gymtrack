import { Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { getExercise } from '@/features/exercises/catalog'
import { useWorkouts } from '@/features/workout/model'
import { useDraft } from '@/features/workout/session'
import { StartButton } from '@/features/workout/StartButton'
import { Button } from '@/ui/Button'
import { nextRoutineDay, useRoutines } from './model'
import { useStartDay } from './useStartDay'

/** Entreno sugerido en Inicio; sin rutinas, o con uno en curso, el botón general. */
export function NextWorkout() {
  const { owner } = useAccount()
  const routines = useRoutines(owner)
  const workouts = useWorkouts(owner)
  const draft = useDraft()
  const startDay = useStartDay()
  if (!routines || !workouts) return null

  const next = nextRoutineDay(routines, workouts)
  if (draft || !next) return <StartButton />
  const { routine, day } = next
  return (
    <>
      <section className="rounded-2xl bg-surface p-5">
        <p className="text-sm text-muted">Tu próximo entreno</p>
        <h2 className="mt-0.5 text-xl font-bold">{day.name}</h2>
        <p className="mt-1 text-sm text-pretty text-muted">
          {day.exercises.map((e) => getExercise(e.exerciseId).name).join(', ')}
        </p>
        <Button className="mt-4 min-h-14! text-lg" onClick={() => startDay(routine.id, day)}>
          <Play size={20} fill="currentColor" aria-hidden />
          Empezar entreno
        </Button>
        <Link to={`/rutina/${routine.id}`} className="-mb-2 mt-1 flex min-h-11 items-center justify-center text-sm font-semibold">
          Ver rutina: {routine.name}
        </Link>
      </section>
      <StartButton secondary />
    </>
  )
}
