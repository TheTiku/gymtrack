import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { COLLECTIONS, db, deleteRecord, getRecord, importRecords, updateRecord } from '@/db/local'
import { createBackup, parseBackup } from '@/features/backup/backup'
import { parseCsv, parseDay, toCsv } from '@/features/backup/csv'
import { bodyToCsv, importCsv, workoutsToCsv } from '@/features/backup/tables'
import { DEFAULT_PREFERENCES } from '@/features/diet/dishes'
import { generatePlan } from '@/features/diet/plan'
import { EXERCISES } from '@/features/exercises/catalog'
import { DEFAULT_PROFILE, normalizeProfile } from '@/features/profile/profile'
import { modelPhoto } from '@/features/profile/photo'
import { PHOTO_GROUPS, PHOTO_MODELS } from '@/features/profile/models'
import type { SavedWorkout, WorkoutSet } from '@/features/workout/model'
import { newRoutineExercise, newDay } from '@/features/routines/model'

const [A, B] = [EXERCISES[0]!, EXERCISES[1]!]
const set = (weight: number | null, reps: number, extra: Partial<WorkoutSet> = {}): WorkoutSet => ({
  id: crypto.randomUUID(), warmup: false, weight, reps, rpe: null, done: true, ...extra,
})
const entry = (exerciseId: string, sets: WorkoutSet[], notes = '') => ({
  id: crypto.randomUUID(), exerciseId, notes, restSeconds: 90, linkedToNext: false, sets,
})
const start = new Date('2026-12-20T18:05').getTime()
const workout: SavedWorkout = {
  id: 'w1',
  name: 'Torso; "A"',
  startedAt: start,
  endedAt: start + 3_600_000,
  exercises: [
    entry(A.id, [set(20, 10, { warmup: true }), set(62.5, 8, { rpe: 8.5 }), set(60, 9, { done: false })], 'Banco\nal 3'),
    { ...entry(B.id, [set(null, 12)]), easy: true },
    entry(A.id, [set(50, 12)]),
  ],
}
const plan = { name: 'Plan', ...generatePlan({ kcal: 2200, protein: 140, carbs: 250, fat: 70 }, DEFAULT_PREFERENCES, 1) }

beforeEach(async () => {
  for (const c of COLLECTIONS) await db.records(c).clear()
})

async function seed(owner: string) {
  const { id, ...data } = workout
  const put = (c: (typeof COLLECTIONS)[number], key: string, value: unknown) => updateRecord(c, owner, key, () => value)
  await put('workouts', id, data)
  await put('profiles', 'me', { ...DEFAULT_PROFILE, name: 'Ana', photo: `data:image/jpeg;base64,${'A'.repeat(20_000)}`, reminder: { days: [1], time: '18:00' }, bars: { [A.id]: 15 }, dietPlan: 'p1', favoriteFoods: [{ id: 'f1', name: 'Yogur', kcal: 90, protein: 5, carbs: 7, fat: 4 }] })
  await put('routines', 'r1', { name: 'R', createdAt: 1, days: [newDay('Día 1', [newRoutineExercise(A.id, 3, [8, 12], 90)])] })
  await put('body_entries', '2026-12-20', { peso: 80.5 })
  await put('goals', 'semana-entrenos', { period: 'semana', metric: 'entrenos', target: 3 })
  await put('meal_plans', 'p1', { ...plan, bought: ['arroz'] })
  await put('food_logs', '2026-12-20', { items: [{ id: 'comida:x', name: 'Arroz con pollo', kcal: 575, protein: 53, carbs: 79, fat: 4.5 }] })
}

it('la foto de perfil es un modelo o una imagen pequeña; lo demás se descarta', () => {
  const photoOf = (photo?: string) => normalizeProfile({ photo }).photo
  const image = 'data:image/jpeg;base64,/9j/4A=='
  expect(photoOf(image)).toBe(image)
  const ids = Object.values(PHOTO_GROUPS).flatMap((models) => Object.keys(models))
  expect(new Set(ids).size).toBe(ids.length) // una clave repetida taparía otro modelo
  expect(Object.keys(PHOTO_MODELS)).toHaveLength(ids.length)
  for (const id of ids) expect(photoOf(modelPhoto(id))).toBe(modelPhoto(id))
  for (const bad of [undefined, '', 'modelo:', 'modelo:<b>', 'modelo:toString', 'https://malo.com/a.jpg', 'data:image/svg+xml;base64,AAAA', image + 'A'.repeat(200_000)])
    expect(normalizeProfile({ photo: bad })).toEqual(DEFAULT_PROFILE)
})

describe('copia de seguridad', () => {
  it('se recupera entera en otro dispositivo o cuenta', async () => {
    await seed('ana')
    const copy = await createBackup('ana')
    await importRecords('otra', parseBackup(copy))
    for (const c of COLLECTIONS) {
      const [a, b] = await Promise.all(['ana', 'otra'].map((o) => db.records(c).where('owner').equals(o).toArray()))
      expect(b!.map((r) => r.data)).toEqual(a!.map((r) => r.data))
      expect(b!.every((r) => r.dirty === 1)).toBe(true)
      expect(b).toHaveLength(1)
    }
  })

  it('devuelve lo borrado, conserva lo nuevo y no toca lo que no cambia', async () => {
    await seed('ana')
    const copy = await createBackup('ana')
    await deleteRecord('workouts', 'ana', 'w1')
    await updateRecord('body_entries', 'ana', '2026-12-24', () => ({ peso: 79 }))
    await db.records('goals').update(['ana', 'semana-entrenos'], { dirty: 0 })
    await importRecords('ana', parseBackup(copy))
    expect(await getRecord('workouts', 'ana', 'w1')).toMatchObject({ startedAt: start })
    expect(await getRecord('body_entries', 'ana', '2026-12-24')).toEqual({ peso: 79 })
    expect((await db.records('goals').get(['ana', 'semana-entrenos']))!.dirty).toBe(0)
  })

  it('rechaza archivos ajenos, dañados o de otra versión', async () => {
    await seed('ana')
    const copy = JSON.parse(await createBackup('ana'))
    const broken = (change: (c: any) => void) => () => {
      const c = structuredClone(copy)
      change(c)
      return parseBackup(JSON.stringify(c))
    }
    expect(broken(() => {})).not.toThrow()
    expect(() => parseBackup('{"a":')).toThrow(/dañado/)
    expect(() => parseBackup('[]')).toThrow(/no es una copia/)
    expect(broken((c) => (c.version = 2))).toThrow(/más nueva/)
    expect(broken((c) => (c.data.workouts = {}))).toThrow(/dañada/)
    expect(broken((c) => (c.data.workouts[0].data.exercises[0].sets = null))).toThrow(/dañada/)
    expect(broken((c) => (c.data.workouts[0].data.startedAt = 'ayer'))).toThrow(/dañada/)
    expect(broken((c) => (c.data.body_entries[0].id = 'ayer'))).toThrow(/dañada/)
    expect(broken((c) => (c.data.body_entries[0].data.peso = 'x'))).toThrow(/dañada/)
    expect(broken((c) => c.data.meal_plans[0].data.days.pop())).toThrow(/dañada/)
    expect(broken((c) => (c.data.profiles[0].id = 'x'))).toThrow(/dañada/)
  })
})

describe('CSV', () => {
  it('entrecomilla lo necesario y se vuelve a leer igual', () => {
    const rows = [['a;b', 'dice "hola"', 'dos\nlíneas'], ['1', '', 'ñ']]
    expect(parseCsv(toCsv(rows))).toEqual(rows)
    expect(toCsv([[62.5, null]])).toBe('\uFEFF62,5;\r\n')
    expect(parseCsv('a,b\n"1,5",2')).toEqual([['a', 'b'], ['1,5', '2']])
  })

  it('entiende las fechas de Excel', () => {
    expect(parseDay('5/1/2026')).toBe('2026-01-05')
    expect(parseDay('2026-01-05')).toBe('2026-01-05')
    expect(parseDay('31/02/2026')).toBeNull()
    expect(parseDay('hoy')).toBeNull()
  })

  it('los entrenos exportados se importan igual, sin duplicar los que ya están', () => {
    const csv = workoutsToCsv([workout])
    const { incoming, skippedRows, alreadySaved } = importCsv(csv, { workouts: [], body: [] })
    expect([skippedRows, alreadySaved]).toEqual([0, 0])
    const [imported] = incoming.workouts as { data: SavedWorkout }[]
    const essence = (w: Pick<SavedWorkout, 'exercises'>) =>
      w.exercises.map((e) => [e.exerciseId, e.notes, e.sets.filter((s) => s.done).map((s) => [s.warmup, s.weight, s.reps, s.rpe])])
    expect(imported!.data).toMatchObject({ name: workout.name, startedAt: start, endedAt: workout.endedAt })
    expect(essence(imported!.data)).toEqual(essence(workout))
    expect(importCsv(csv, { workouts: [workout], body: [] })).toMatchObject({ incoming: { workouts: [] }, alreadySaved: 1 })
  })

  it('cuenta las filas que no entiende', () => {
    const csv = `Fecha,Ejercicio,Repeticiones,Peso_kg\n24/12/2026,${A.name},8,60.5\n24/12/2026,Inventado,8,60\n24/12/2026,${A.name},,60\nx,${A.name},8,60`
    const { incoming, skippedRows } = importCsv(csv, { workouts: [], body: [] })
    expect(skippedRows).toBe(3)
    expect(incoming.workouts).toHaveLength(1)
    expect(() => importCsv('nombre;edad\nAna;30', { workouts: [], body: [] })).toThrow(/columnas/)
  })

  it('las medidas se importan sin perder lo que ya había ese día', () => {
    const csv = bodyToCsv([{ date: '2026-12-20', values: { peso: 80.5 } }])
    const { incoming } = importCsv(csv, { workouts: [], body: [{ date: '2026-12-20', values: { peso: 70, cintura: 84 } }] })
    expect(incoming.body_entries).toEqual([{ id: '2026-12-20', data: { peso: 80.5, cintura: 84 } }])
  })
})
