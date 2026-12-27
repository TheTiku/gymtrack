import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { seriesOf } from '@/features/body/model'
import { achievementsOf, reachedWith } from '@/features/progress/achievements'
import { formatGoal, goalProgress, type TrainingGoal } from '@/features/progress/goals'
import { bestEver, countWeightRecords, exerciseSessions, latestRecords, muscleSets, streakOf, trainedExercises } from '@/features/progress/stats'
import { newEntry, newSet } from '@/features/workout/edits'
import type { SavedWorkout } from '@/features/workout/model'
import { niceTicks } from '@/lib/scale'
import { addWeeks, weekKey } from '@/lib/time'

type Sets = [weight: number, reps: number][]
let n = 0
const workout = (date: string, exercises: Record<string, Sets> = {}): SavedWorkout => {
  const startedAt = new Date(`${date}T18:00`).getTime()
  return {
    id: `w${++n}`,
    name: date,
    startedAt,
    endedAt: startedAt + 60 * 60_000,
    exercises: Object.entries(exercises).map(([id, sets]) => ({
      ...newEntry(id, 90, 0),
      sets: sets.map(([weight, reps]) => ({ ...newSet(), weight, reps, done: true })),
    })),
  }
}
const at = (date: string) => new Date(`${date}T20:00`).getTime()

describe('racha semanal', () => {
  // 2026-12-24 es jueves; su semana empieza el lunes 21.
  const now = at('2026-12-24')
  it('cuenta semanas seguidas y la actual no la rompe hasta que acaba', () => {
    const weeks = ['2026-12-15', '2026-12-13', '2026-12-01'].map((d) => workout(d))
    expect(streakOf(weeks, now)).toEqual({ current: 3, best: 3, trainedThisWeek: false })
    expect(streakOf([workout('2026-12-21'), ...weeks], now)).toEqual({ current: 4, best: 4, trainedThisWeek: true })
  })
  it('una semana en blanco la corta, pero la mejor se conserva', () => {
    const weeks = ['2026-12-22', '2026-12-08', '2026-12-01', '2026-11-24'].map((d) => workout(d))
    expect(streakOf(weeks, now)).toMatchObject({ current: 1, best: 3 })
    expect(streakOf([], now)).toEqual({ current: 0, best: 0, trainedThisWeek: false })
  })
  it('sobrevive al cambio de año y de hora', () => {
    const dates = Array.from({ length: 52 }, (_, i) => addWeeks(at('2027-06-10'), -i))
    const year = dates.map((d) => ({ ...workout('2027-01-01'), startedAt: d.getTime() }))
    expect(new Set(dates.map(weekKey)).size).toBe(52)
    expect(streakOf(year, at('2027-06-10'))).toMatchObject({ current: 52, best: 52 })
  })
})

describe('ejercicios', () => {
  const history = [
    workout('2026-12-20', { '0042': [[70, 5], [60, 10]] }),
    workout('2026-12-10', { '0042': [[65, 8]], '0077': [[0, 20]] }),
    workout('2026-12-01', { '0042': [[60, 8]] }),
  ]
  it('ordena las sesiones y saca lo mejor de cada una', () => {
    const sessions = exerciseSessions('0042', history)
    expect(sessions.map((s) => s.best.peso?.value)).toEqual([60, 65, 70])
    expect(sessions[2]!.best.volumen?.value).toBe(950)
    expect(bestEver(sessions, 'reps')).toMatchObject({ value: 10, at: history[0]!.startedAt })
  })
  it('sin peso solo quedan las repeticiones', () => {
    const [session] = exerciseSessions('0077', history)
    expect(session!.best).toMatchObject({ peso: null, '1rm': null, volumen: null })
    expect(session!.best.reps?.value).toBe(20)
  })
  it('lista los ejercicios hechos y los últimos récords', () => {
    expect(trainedExercises(history).map((e) => e.exerciseId)).toEqual(['0042', '0077'])
    const records = latestRecords(history, 5)
    expect(records.map((r) => [r.kind, r.value])).toEqual([['peso', 70], ['peso', 65]])
    expect(countWeightRecords(history)).toBe(2)
  })
})

it('el músculo secundario suma media serie y el calentamiento nada', () => {
  const w = workout('2026-12-20', { '0042': [[60, 8], [60, 8], [60, 8]] })
  w.exercises[0]!.sets[0]!.warmup = true
  expect(Object.fromEntries(muscleSets([w]))).toEqual({ pecho: 2, triceps: 1, hombros: 1 })
})

describe('metas y logros', () => {
  const now = at('2026-12-24')
  const weekly: TrainingGoal = { period: 'semana', metric: 'entrenos', target: 2 }
  const workouts = [
    workout('2026-12-23', { '0042': [[100, 10]] }),
    workout('2026-12-21'),
    workout('2026-12-02', { '0042': [[50, 10]] }),
    workout('2026-11-30'),
  ]
  it('mide la semana y el mes naturales', () => {
    expect(goalProgress(weekly, workouts, now)).toBe(2)
    expect(goalProgress({ ...weekly, period: 'mes' }, workouts, now)).toBe(3)
    expect(goalProgress({ period: 'mes', metric: 'volumen', target: 1 }, workouts, now)).toBe(1500)
    expect(goalProgress({ period: 'semana', metric: 'tiempo', target: 1 }, workouts, now)).toBe(120)
    expect(formatGoal('tiempo', 0, 'kg')).toBe('0 min')
  })
  it('los niveles alcanzados y el siguiente', () => {
    const total = achievementsOf(workouts, now)
    expect(total.find((a) => a.id === 'entrenos')).toMatchObject({ reached: [1], next: 10 })
    expect(total.find((a) => a.id === 'volumen')).toMatchObject({ value: 1500, reached: [1000] })
  })
  it('celebra solo lo que se consigue con ese entreno', () => {
    expect(reachedWith(workouts[0]!.id, workouts, [weekly], 'kg', now)).toEqual([
      'Meta cumplida: entrenos esta semana',
      'Logro: 1000\u00a0kg levantados',
      'Logro: 1 récord de peso',
    ])
    expect(reachedWith('otro', workouts, [weekly], 'kg', now)).toEqual([])
  })
})

it('la serie corporal va en orden y omite los días sin esa medida', () => {
  const entries = [
    { date: '2026-12-03', values: { peso: 79 } },
    { date: '2026-12-02', values: { cintura: 85 } },
    { date: '2026-12-01', values: { peso: 80 } },
  ]
  expect(seriesOf(entries, 'peso').map((p) => p.value)).toEqual([80, 79])
})

it('las marcas del eje son redondas y cubren los datos', () => {
  expect(niceTicks(61, 78)).toEqual([60, 70, 80])
  expect(niceTicks(0, 12)).toEqual([0, 5, 10, 15])
  for (const [min, max] of [[80, 80], [0.1, 0.4], [79.6, 80.3], [900, 12500], [0, 0]] as const) {
    const ticks = niceTicks(min, max)
    expect(ticks[0]).toBeLessThanOrEqual(min)
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(max)
    expect(ticks.length).toBeGreaterThanOrEqual(2)
    expect(ticks.length).toBeLessThanOrEqual(6)
  }
})
