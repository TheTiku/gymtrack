import 'fake-indexeddb/auto'
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getRecord } from '@/db/local'
import { advance, CIRCUITS, minutesIn, minutesOf, stepsOf } from '@/features/circuits/circuits'
import { addEaten, addWater, type FoodLog } from '@/features/diet/log'
import { EXERCISES, getExercise, type Equipment } from '@/features/exercises/catalog'
import { PLACE_EQUIPMENT } from '@/features/onboarding/answers'
import { fatigueOf, tiredMuscles } from '@/features/train/recovery'
import { secondsOf, workoutForToday } from '@/features/train/today'
import { newEntry } from '@/features/workout/edits'
import { STRETCH_ROUTINES, STRETCHES, stretchAfter, stretchSteps } from '@/features/stretches/stretches'
import type { Workout } from '@/features/workout/model'

const NOW = new Date('2026-12-25T18:00').getTime()
const HOUR = 3_600_000
const trained = (hoursAgo: number, exerciseId: string, sets: number): Workout => {
  const entry = newEntry(exerciseId, 60, sets)
  return {
    name: 'x', startedAt: NOW - (hoursAgo + 1) * HOUR, endedAt: NOW - hoursAgo * HOUR,
    exercises: [{ ...entry, sets: entry.sets.map((s) => ({ ...s, weight: 50, reps: 8, done: true })) }],
  }
}

describe('descanso de los músculos', () => {
  it('recién entrenado está cansado y a los tres días ya no', () => {
    const after = (hours: number) => fatigueOf([trained(hours, '0042', 8)], NOW).pecho ?? 0
    expect(after(0)).toBe(1)
    expect(after(24)).toBeLessThan(after(12))
    expect(after(72)).toBe(0)
    expect(tiredMuscles(fatigueOf([trained(2, '0042', 4)], NOW))).toContain('pecho')
    expect(fatigueOf([trained(-5, '0042', 4)], NOW)).toEqual({})
  })
  it('cuenta el entreno que más pesa, no el último', () => {
    expect(fatigueOf([trained(20, '0042', 1), trained(24, '0042', 12)], NOW).pecho).toBeCloseTo(1 - 24 / 72)
  })
})

describe('entreno para hoy', () => {
  const base = { goal: 'hipertrofia', level: 'principiante', fatigue: {} } as const
  it('cabe en el tiempo, sin repetir y con el material que hay', () => {
    const wrong: string[] = []
    for (const [place, equipment] of Object.entries(PLACE_EQUIPMENT) as [string, Equipment[]][])
      for (const goal of ['fuerza', 'hipertrofia', 'perdida_grasa'] as const)
        for (const level of ['principiante', 'intermedio', 'avanzado'] as const)
          for (const minutes of [20, 30, 45, 60])
            for (const turn of [0, 1, 2, 7]) {
              const plan = workoutForToday({ goal, level, minutes, equipment, turn, fatigue: {} })
              const label = `${place} ${goal} ${level} ${minutes} ${turn}`
              const ids = plan.map((e) => e.exerciseId)
              if (ids.length < 2) wrong.push(`${label}: ${ids.length} ejercicios`)
              if (new Set(ids).size !== ids.length) wrong.push(`${label}: repetidos`)
              if (plan.reduce((sum, e) => sum + secondsOf(e), 0) > minutes * 60) wrong.push(`${label}: no cabe`)
              if (ids.some((id) => !['corporal', ...equipment].includes(getExercise(id).equipment))) wrong.push(`${label}: material`)
            }
    expect(wrong).toEqual([])
  })
  it('deja descansar lo cansado y cambia al pedir otra propuesta', () => {
    const equipment = PLACE_EQUIPMENT.gimnasio
    const plan = workoutForToday({ ...base, minutes: 60, equipment, fatigue: { pecho: 0.9, cuadriceps: 0.8 } })
    for (const e of plan) expect(['pecho', 'cuadriceps']).not.toContain(getExercise(e.exerciseId).primary)
    const ids = (turn: number) => workoutForToday({ ...base, minutes: 45, equipment, turn }).map((e) => e.exerciseId)
    expect(ids(1)).not.toEqual(ids(0))
  })
})

describe('circuitos', () => {
  it('usan ejercicios que existen y dicen bien los minutos', () => {
    const known = new Set(EXERCISES.map((e) => e.id))
    for (const c of CIRCUITS) {
      for (const id of c.exercises) expect(known.has(id), id).toBe(true)
      expect(stepsOf(c)).toHaveLength(c.exercises.length * c.rounds * 2)
    }
    expect(minutesOf(CIRCUITS.find((c) => c.id === 'ocho')!)).toBe(8)
  })
  it('avanza por el reloj, también tras un rato en segundo plano, y termina', () => {
    const steps = stepsOf(CIRCUITS[0]!) // 10 de preparación, 30 de trabajo, 20 de descanso
    const start = { index: 0, endsAt: 10_000 }
    expect(advance(start, steps, 9_999)).toEqual(start)
    expect(advance(start, steps, 10_000)).toEqual({ index: 1, endsAt: 40_000 })
    expect(advance(start, steps, 45_000)).toEqual({ index: 2, endsAt: 60_000 })
    expect(advance(start, steps, 9_999_999).index).toBe(steps.length)
  })
})

describe('estiramientos', () => {
  it('tienen dibujos, duran poco y alternan colocarse y aguantar', () => {
    for (const id of Object.keys(STRETCHES)) for (const k of [1, 2]) expect(existsSync(`public/exercises/${id}-${k}.svg`), id).toBe(true)
    for (const routine of STRETCH_ROUTINES) {
      const steps = stretchSteps(routine)
      expect(steps.map((s) => s.kind === 'trabajo')).toEqual(steps.map((_, i) => i % 2 === 1))
      expect(new Set(routine.stretches).size).toBe(routine.stretches.length)
      expect(steps.at(-1)!.number).toBe(routine.stretches.length)
      expect(minutesIn(steps)).toBeGreaterThanOrEqual(3)
      expect(minutesIn(steps)).toBeLessThanOrEqual(6)
    }
  })
  it('se proponen según lo entrenado', () => {
    const legs = CIRCUITS.find((c) => c.id === 'pierna')!.exercises
    expect(stretchAfter(legs).id).toBe('piernas')
    expect(stretchAfter(['0042', '0043']).id).toBe('torso')
    expect(stretchAfter(['0042', legs[0]!]).id).toBe('completo')
    expect(stretchAfter([]).id).toBe('completo')
  })
})

it('el agua y la comida del día no se pisan', async () => {
  const day = '2026-12-25'
  await addWater('ana', day, 1)
  await addEaten('ana', day, { id: 'a', name: 'Pan', kcal: 80, protein: 3, carbs: 15, fat: 1 })
  await addWater('ana', day, 1)
  await addWater('ana', day, -1)
  const log = await getRecord<FoodLog>('food_logs', 'ana', day)
  expect(log).toMatchObject({ water: 1, items: [{ id: 'a' }] })
  await addWater('ana', '2026-12-24', -1)
  expect(await getRecord<FoodLog>('food_logs', 'ana', '2026-12-24')).toEqual({ items: [], water: 0 })
})
