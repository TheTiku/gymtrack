import { MUSCLES, type Muscle } from '@/features/exercises/catalog'
import { muscleSets } from '@/features/progress/stats'
import type { Workout } from '@/features/workout/model'

const HOUR = 3_600_000
/** Horas de descanso que pide un músculo: un día y algo más por cada serie, hasta tres días. */
const hoursNeeded = (sets: number) => Math.min(72, 24 + sets * 4)

/** Lo cansado que está cada músculo, de 0 (descansado) a 1 (recién entrenado). Es una estimación por tiempo y series. */
export function fatigueOf(workouts: Workout[], now = Date.now()): Partial<Record<Muscle, number>> {
  const fatigue: Partial<Record<Muscle, number>> = {}
  for (const workout of workouts) {
    const hours = (now - (workout.endedAt ?? workout.startedAt)) / HOUR
    if (hours < 0 || hours >= 72) continue
    for (const [muscle, sets] of muscleSets([workout])) {
      const left = 1 - hours / hoursNeeded(sets)
      if (muscle !== 'cardio' && left > (fatigue[muscle] ?? 0)) fatigue[muscle] = left
    }
  }
  return fatigue
}

/** Por encima, mejor dejarlo descansar. */
export const TIRED = 0.4

export const tiredMuscles = (fatigue: Partial<Record<Muscle, number>>) =>
  (Object.keys(MUSCLES) as Muscle[]).filter((m) => (fatigue[m] ?? 0) > TIRED)
