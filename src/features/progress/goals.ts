import { useLiveQuery } from 'dexie-react-hooks'
import { db, deleteRecord, updateRecord } from '@/db/local'
import type { Units } from '@/features/profile/profile'
import { workoutTotals, type Workout } from '@/features/workout/model'
import { dayKey, duration, weekKey } from '@/lib/time'
import { formatVolume } from '@/lib/units'

export type GoalPeriod = 'semana' | 'mes'
export type GoalMetric = 'entrenos' | 'tiempo' | 'volumen'

export interface TrainingGoal {
  period: GoalPeriod
  metric: GoalMetric
  /** Entrenos, minutos o kg, según la medida. */
  target: number
}

/** Una meta por periodo y medida: fijarla otra vez cambia la que había. */
export const goalId = ({ period, metric }: Pick<TrainingGoal, 'period' | 'metric'>) => `${period}-${metric}`

const ORDER = ['semana-entrenos', 'semana-tiempo', 'semana-volumen', 'mes-entrenos', 'mes-tiempo', 'mes-volumen']

export function useGoals(owner: string): TrainingGoal[] | undefined {
  return useLiveQuery(async () => {
    const records = await db.records('goals').where('owner').equals(owner).toArray()
    return records
      .filter((r) => !r.deleted)
      .map((r) => r.data as TrainingGoal)
      .sort((a, b) => ORDER.indexOf(goalId(a)) - ORDER.indexOf(goalId(b)))
  }, [owner])
}

export const saveGoal = (owner: string, goal: TrainingGoal) =>
  updateRecord<TrainingGoal>('goals', owner, goalId(goal), () => goal)
export const deleteGoal = (owner: string, goal: TrainingGoal) => deleteRecord('goals', owner, goalId(goal))

/** Lo que se lleva en la semana o el mes natural en curso. */
export function goalProgress({ period, metric }: TrainingGoal, workouts: Workout[], now = Date.now()): number {
  const key = (at: number) => (period === 'semana' ? weekKey(at) : dayKey(at).slice(0, 7))
  const current = workouts.filter((w) => key(w.startedAt) === key(now))
  if (metric === 'entrenos') return current.length
  const totals = current.map(workoutTotals)
  return metric === 'tiempo'
    ? totals.reduce((sum, t) => sum + t.ms, 0) / 60_000
    : totals.reduce((sum, t) => sum + t.volume, 0)
}

export function formatGoal(metric: GoalMetric, value: number, units: Units) {
  if (metric === 'volumen') return formatVolume(value, units)
  if (metric === 'tiempo') return value < 1 ? '0 min' : duration(value * 60_000)
  return String(value)
}

export const goalTitle = ({ period, metric }: Pick<TrainingGoal, 'period' | 'metric'>) =>
  `${{ entrenos: 'Entrenos', tiempo: 'Tiempo', volumen: 'Peso total' }[metric]} ${period === 'semana' ? 'esta semana' : 'este mes'}`
