import { CalendarRange, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Workout } from '@/features/workout/model'
import type { SavedRoutine } from './model'
import { programStatus, WEEKS } from './program'

/** Lleva al programa de una rutina y dice por dónde va. */
export function ProgramLink({ routine, workouts }: { routine: SavedRoutine; workouts: Workout[] }) {
  const status = routine.program && programStatus(routine.program, routine.id, workouts)
  return (
    <Link to={`/rutina/${routine.id}/programa`} className="flex min-h-20 items-center gap-4 rounded-2xl bg-surface px-5 py-3">
      <CalendarRange size={26} className="shrink-0 text-accent-ink" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold">Programa de 8 semanas</span>
        <span className="block text-pretty text-muted">
          {!status
            ? 'Tu rutina sube sola cada semana'
            : status.finished
              ? 'Completado'
              : `Semana ${status.week}: ${WEEKS[status.week - 1]!.name.toLowerCase()}`}
        </span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
    </Link>
  )
}
