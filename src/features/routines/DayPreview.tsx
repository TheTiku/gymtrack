import { useState, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { getExercise, MEASURE, measureOf, type Exercise } from '@/features/exercises/catalog'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { ExerciseSheet } from '@/features/exercises/ExerciseSheet'
import { supersetLabels } from '@/features/workout/edits'
import { formatReps, type RoutineDay } from './model'

/** Un día de rutina, solo lectura. Al tocar un ejercicio se ve cómo se hace. */
export function DayPreview({ day, action }: { day: RoutineDay; action?: ReactNode }) {
  const labels = supersetLabels(day.exercises)
  const [shown, setShown] = useState<Exercise | null>(null)
  return (
    <section className="rounded-2xl bg-surface p-4">
      <h2 className="text-lg font-semibold">{day.name}</h2>
      {day.exercises.length === 0 && <p className="mt-1 text-muted">Este día aún no tiene ejercicios.</p>}
      <ul className="mt-2 divide-y divide-line">
        {day.exercises.map((e, i) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => setShown(getExercise(e.exerciseId))}
              className="flex w-full items-center gap-3 py-2 text-left"
            >
              <ExerciseThumb id={e.exerciseId} className="size-12" />
              <span className="min-w-0 flex-1 break-words hyphens-auto">
                {labels[i] && <span className="block text-sm font-semibold text-accent-ink">Superserie {labels[i]}</span>}
                <span className="block leading-snug font-medium">{getExercise(e.exerciseId).name}</span>
                <span className="block text-sm text-muted">
                  {e.sets} {e.sets === 1 ? 'serie' : 'series'} de {formatReps(e.repRange)} {MEASURE[measureOf(e.exerciseId)].word}
                </span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {action && <div className="mt-3">{action}</div>}
      <ExerciseSheet exercise={shown} onClose={() => setShown(null)} />
    </section>
  )
}
