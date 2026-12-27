import { useMemo, useState } from 'react'
import { ChartLine, ChevronRight, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { getExercise } from '@/features/exercises/catalog'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { useWorkouts } from '@/features/workout/model'
import { formatRecord, recordLabel } from '@/features/workout/records'
import { shortDate } from '@/lib/time'
import { Button } from '@/ui/Button'
import { EmptyState } from '@/ui/Page'
import { MuscleVolume } from './MuscleVolume'
import { latestRecords, trainedExercises } from './stats'

const FIRST_EXERCISES = 6

export function TrainingSection() {
  const { owner, profile } = useAccount()
  const workouts = useWorkouts(owner)
  const [showAll, setShowAll] = useState(false)
  const records = useMemo(() => latestRecords(workouts ?? [], 3), [workouts])
  if (!workouts) return null
  if (workouts.length === 0)
    return (
      <EmptyState icon={ChartLine} title="Sin entrenos todavía">
        Cuando guardes el primero verás aquí tus récords y cuánto vas mejorando.
      </EmptyState>
    )

  const exercises = trainedExercises(workouts)
  return (
    <div className="space-y-7">
      {records.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Últimos récords</h2>
          <ul className="divide-y divide-line">
            {records.map((r) => (
              <li key={`${r.workoutId}-${r.exerciseId}`}>
                <Link to={`/progreso/${r.exerciseId}`} className="flex min-h-16 items-center gap-3 py-2.5">
                  <Trophy size={20} className="shrink-0 text-accent-ink" aria-hidden />
                  {/* Con la letra muy grande, la marca baja debajo del nombre. */}
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3">
                    <span className="min-w-[min(8.5rem,100%)] flex-1 break-words hyphens-auto">
                      <span className="block leading-snug font-medium">{getExercise(r.exerciseId).name}</span>
                      <span className="block text-sm text-muted">
                        {recordLabel(r.kind, r.exerciseId)}, {shortDate(r.at)}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-sm font-bold">{formatRecord(r, profile.units, r.exerciseId)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="text-lg font-semibold">Tus ejercicios</h2>
        <p className="mt-0.5 mb-2 text-sm text-pretty text-muted">Toca uno para ver tus récords y cuánto has mejorado.</p>
        <ul className="divide-y divide-line">
          {(showAll ? exercises : exercises.slice(0, FIRST_EXERCISES)).map(({ exerciseId, at }) => (
            <li key={exerciseId}>
              <Link to={`/progreso/${exerciseId}`} className="flex items-center gap-3 py-2.5">
                <ExerciseThumb id={exerciseId} className="size-12" />
                <span className="min-w-0 flex-1 break-words hyphens-auto">
                  <span className="block leading-snug font-medium">{getExercise(exerciseId).name}</span>
                  <span className="block text-sm text-muted">Última vez: {shortDate(at)}</span>
                </span>
                <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        {!showAll && exercises.length > FIRST_EXERCISES && (
          <Button variant="secondary" className="mt-3" onClick={() => setShowAll(true)}>
            Ver los {exercises.length} ejercicios
          </Button>
        )}
      </section>

      <MuscleVolume workouts={workouts} />
    </div>
  )
}
