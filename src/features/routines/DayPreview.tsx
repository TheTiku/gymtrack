import type { ReactNode } from 'react'
import { getExercise } from '@/features/exercises/catalog'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { supersetLabels } from '@/features/workout/edits'
import { formatReps, type RoutineDay } from './model'

/** Un día de rutina, solo lectura. */
export function DayPreview({ day, action }: { day: RoutineDay; action?: ReactNode }) {
  const labels = supersetLabels(day.exercises)
  return (
    <section className="rounded-2xl bg-surface p-4">
      <h2 className="text-lg font-semibold">{day.name}</h2>
      {day.exercises.length === 0 && <p className="mt-1 text-muted">Este día aún no tiene ejercicios.</p>}
      <ul className="mt-2 divide-y divide-line">
        {day.exercises.map((e, i) => (
          <li key={e.id} className="flex items-center gap-3 py-2">
            <ExerciseThumb id={e.exerciseId} className="size-12" />
            <span className="min-w-0 flex-1">
              {labels[i] && <span className="block text-sm font-semibold text-accent-ink">Superserie {labels[i]}</span>}
              <span className="block leading-snug font-medium">{getExercise(e.exerciseId).name}</span>
            </span>
            <span className="shrink-0 font-mono text-sm font-semibold">
              {e.sets} × {formatReps(e.repRange)}
            </span>
          </li>
        ))}
      </ul>
      {action && <div className="mt-3">{action}</div>}
    </section>
  )
}
