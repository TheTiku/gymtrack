import type { Units } from '@/features/profile/profile'
import { workoutTotals, type Workout } from '@/features/workout/model'
import { formatVolume } from '@/lib/units'
import { countWeightRecords, streakOf } from './stats'
import { goalProgress, goalTitle, type TrainingGoal } from './goals'

export type AchievementId = 'entrenos' | 'racha' | 'volumen' | 'records'

const LEVELS: Record<AchievementId, number[]> = {
  entrenos: [1, 10, 25, 50, 100, 250, 500],
  racha: [2, 4, 8, 12, 26, 52],
  volumen: [1_000, 10_000, 50_000, 100_000, 500_000, 1_000_000],
  records: [1, 10, 25, 50, 100],
}

export interface Achievement {
  id: AchievementId
  value: number
  reached: number[]
  next: number | null
}

export function achievementsOf(workouts: Workout[], now = Date.now()): Achievement[] {
  const values: Record<AchievementId, number> = {
    entrenos: workouts.length,
    racha: streakOf(workouts, now).best,
    volumen: workouts.reduce((sum, w) => sum + workoutTotals(w).volume, 0),
    records: countWeightRecords(workouts),
  }
  return (Object.keys(LEVELS) as AchievementId[]).map((id) => ({
    id,
    value: values[id],
    reached: LEVELS[id].filter((level) => values[id] >= level),
    next: LEVELS[id].find((level) => values[id] < level) ?? null,
  }))
}

export function formatLevel(id: AchievementId, n: number, units: Units) {
  if (id === 'volumen') return `${formatVolume(n, units)} levantados`
  const [one, many] = {
    entrenos: ['entreno', 'entrenos'],
    racha: ['semana seguida', 'semanas seguidas'],
    records: ['récord de peso', 'récords de peso'],
  }[id] as [string, string]
  return `${n} ${n === 1 ? one : many}`
}

/** Logros y metas que se alcanzan justo con este entreno, para celebrarlos al terminarlo. */
export function reachedWith(
  workoutId: string,
  workouts: (Workout & { id: string })[],
  goals: TrainingGoal[],
  units: Units,
  now = Date.now(),
): string[] {
  const before = workouts.filter((w) => w.id !== workoutId)
  const previous = achievementsOf(before, now)
  return [
    ...goals
      .filter((g) => goalProgress(g, workouts, now) >= g.target && goalProgress(g, before, now) < g.target)
      .map((g) => `Meta cumplida: ${goalTitle(g).toLowerCase()}`),
    ...achievementsOf(workouts, now)
      .filter((a, i) => a.reached.length > previous[i]!.reached.length)
      .map((a) => (a.id === 'entrenos' && a.value === 1 ? 'Tu primer entreno' : `Logro: ${formatLevel(a.id, a.reached.at(-1)!, units)}`)),
  ]
}
