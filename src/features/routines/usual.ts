import { getExercise } from '@/features/exercises/catalog'
import type { Place } from '@/features/onboarding/answers'
import type { Level } from './generator'
import type { SavedRoutine } from './model'

/** Donde suele entrenar, según el material de sus rutinas. */
export function usualPlace(routines: Pick<SavedRoutine, 'days'>[]): Place {
  const used = new Set(routines.flatMap((r) => r.days.flatMap((d) => d.exercises.map((e) => getExercise(e.exerciseId).equipment))))
  used.delete('corporal')
  if (routines.length && used.size === 0) return 'nada'
  return used.size === 1 && used.has('mancuernas') ? 'casa' : 'gimnasio'
}

/** Lo que ya sabe hacer, según los entrenos que lleva. */
export const usualLevel = (expert: boolean | undefined, workouts: number): Level =>
  expert ? 'avanzado' : workouts >= 30 ? 'intermedio' : 'principiante'
