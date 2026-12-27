import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { getRecord } from '@/db/local'
import { getExercise } from '@/features/exercises/catalog'
import { newDay, newRoutineExercise, nextRoutineDay, saveRoutine, setProgram, type Routine, type SavedRoutine } from '@/features/routines/model'
import { currentWeek, dayInWeek, programStatus, WEEKS } from '@/features/routines/program'
import { newEntry, workoutFromDay } from '@/features/workout/edits'
import { daysOff, lastSession, previousLike, wasEasy, type WorkingSet, type Workout } from '@/features/workout/model'
import { suggestComeback, suggestLight, suggestNext } from '@/features/workout/progression'

const ex = (id: string, sets = 3, range: [number, number] = [8, 12]) => newRoutineExercise(id, sets, range, 90)
const day = newDay('A', [ex('0042'), ex('0043', 4), ex('0122', 2)])
const routine: SavedRoutine = { id: 'r', name: 'R', createdAt: 1, days: [day, newDay('B', [ex('0042')])], program: { startedAt: 100, perWeek: 3 } }
const done = (n: number, routineId = 'r', from = 100): Workout[] =>
  Array.from({ length: n }, (_, i) => ({ name: '', startedAt: from + i, endedAt: from + i + 1, exercises: [], routineId, dayId: routine.days[i % 2]!.id })).reverse()
const status = (n: number) => programStatus(routine.program!, 'r', done(n))

describe('programa de 8 semanas', () => {
  it('avanza con los entrenos de su rutina desde que empezó', () => {
    expect(status(0)).toMatchObject({ week: 1, done: 0, finished: false })
    expect(status(2)).toMatchObject({ week: 1, done: 2 })
    expect(status(3)).toMatchObject({ week: 2, done: 0 })
    expect(status(23)).toMatchObject({ week: 8, done: 2, finished: false })
    expect(status(24)).toMatchObject({ week: 8, finished: true })
    expect(programStatus(routine.program!, 'r', [...done(5, 'otra'), ...done(5, 'r', 10)])).toMatchObject({ week: 1, done: 0 })
    expect(currentWeek(routine, done(12))?.light).toBe(true)
    expect(currentWeek(routine, done(24))).toBeUndefined()
  })
  it('cambia las series y las repeticiones sin tocar la rutina', () => {
    const sets = (w: number) => dayInWeek(day, WEEKS[w - 1]).exercises.map((e) => e.sets)
    const before = structuredClone(day)
    expect([1, 2, 4, 5, 8].map(sets)).toEqual([[2, 3, 2], [3, 4, 2], [4, 5, 2], [2, 2, 1], [4, 5, 2]])
    expect(dayInWeek(day, WEEKS[5]).exercises.map((e) => e.repRange)).toEqual([[6, 8], [6, 8], [8, 12]])
    expect(dayInWeek(newDay('F', [ex('0042', 3, [3, 6])]), WEEKS[5]).exercises[0]!.repRange).toEqual([3, 6])
    expect(dayInWeek(day, undefined)).toBe(day)
    expect(day).toEqual(before)
  })
  it('una superserie lleva las mismas series en todos sus ejercicios', () => {
    const linked = newDay('S', [ex('0042'), { ...ex('0043'), linkedToNext: true }, ex('0122'), ex('0055')])
    expect(dayInWeek(linked, WEEKS[3]).exercises.map((e) => e.sets)).toEqual([4, 4, 4, 3])
  })
  it('la semana de más peso lo sube el primer día', () => {
    const last: WorkingSet[] = [{ id: 'a', weight: 60, reps: 8, rpe: null }]
    const range = dayInWeek(day, WEEKS[5]).exercises[0]!.repRange
    expect(suggestNext(last, getExercise('0042'), { goal: 'hipertrofia', units: 'kg' }, range)).toEqual({ weight: 62.5, reps: 6, action: 'mas_peso' })
  })
  it('manda sobre la última rutina usada hasta que se acaba', () => {
    const other: SavedRoutine = { id: 'o', name: 'O', createdAt: 2, days: [newDay('X', [ex('0042')])] }
    const later = done(1, 'o', 900)
    expect(nextRoutineDay([other, routine], later)?.day.name).toBe('A')
    expect(nextRoutineDay([other, routine], [...later, ...done(1)])?.day.name).toBe('B')
    expect(nextRoutineDay([other, routine], [...later, ...done(24)])?.day.name).toBe('X')
  })
})

describe('semana suave', () => {
  const sets = (weight: number, reps: number): WorkingSet[] => [{ id: 'a', weight, reps, rpe: null }]
  it('propone menos peso o menos repeticiones', () => {
    expect(suggestLight(sets(60, 10), getExercise('0042'), 'kg', [8, 12])).toEqual({ weight: 50, reps: 8, action: 'suave' })
    expect(suggestLight(sets(2, 10), getExercise('0055'), 'kg')).toMatchObject({ weight: 2 })
    expect(suggestLight(sets(0, 10), getExercise('g13'), 'kg')).toMatchObject({ weight: 0, reps: 7 })
    expect(suggestLight(sets(20, 10), getExercise('0122'), 'kg')).toMatchObject({ weight: 20 }) // nunca menos que la barra sola
    expect(suggestLight([], getExercise('0042'), 'kg')).toBeNull()
  })
  it('no cuenta para la siguiente propuesta ni para comparar', () => {
    const w = (at: number, weight: number, light?: boolean): Workout => {
      const entry = newEntry('0042', 60, 1)
      return { ...workoutFromDay('r', day, at, light), endedAt: at + 1, exercises: [{ ...entry, sets: entry.sets.map((s) => ({ ...s, weight, reps: 8, done: true })) }] }
    }
    const history = [w(3, 60), w(2, 50, true), w(1, 57.5)]
    expect(lastSession('0042', history.slice(1))?.[0]?.weight).toBe(57.5)
    expect(lastSession('0042', [history[1]!])?.[0]?.weight).toBe(50)
    expect(previousLike(history[0]!, history)?.startedAt).toBe(1)
    expect(previousLike(history[1]!, history)).toBeUndefined()
  })
})

it('solo se sigue un programa, y editar la rutina no lo pierde', async () => {
  const get = (id: string) => getRecord<Routine>('routines', 'ana', id)
  const plain: SavedRoutine = { id: 'p', name: 'P', createdAt: 3, days: [day] }
  await saveRoutine('ana', 'r', { ...routine, name: 'Otro nombre' })
  await saveRoutine('ana', 'p', plain)
  expect((await get('r'))?.program).toEqual(routine.program)
  await setProgram('ana', [routine, plain], 'p', { startedAt: 5, perWeek: 2 })
  expect((await get('r'))?.program).toBeUndefined()
  expect((await get('p'))?.program?.perWeek).toBe(2)
  await setProgram('ana', [{ ...plain, program: { startedAt: 5, perWeek: 2 } }], 'p')
  expect((await get('p'))?.program).toBeUndefined()
})

describe('volver tras un parón', () => {
  const DAY = 86_400_000
  const sets = (weight: number, reps: number): WorkingSet[] => [{ id: 'a', weight, reps, rpe: null }]
  const w = (day: number, id: string, extra: Partial<Workout> = {}): Workout => {
    const entry = newEntry(id, 60, 1)
    return { name: '', startedAt: day * DAY, endedAt: day * DAY + 1, exercises: [{ ...entry, sets: entry.sets.map((s) => ({ ...s, weight: 60, reps: 8, done: true })) }], ...extra }
  }
  it('cuenta los días sin entrenar, no los que hace de ese ejercicio', () => {
    expect(daysOff('0042', [w(10, '0042')], 40 * DAY)).toBe(30)
    // Se ha seguido entrenando otra cosa: no hay parón.
    expect(daysOff('0042', [w(35, '0043'), w(22, '0043'), w(10, '0042')], 40 * DAY)).toBe(13)
    // Segundo día tras volver: lo de ese día tampoco se ha hecho en semanas.
    expect(daysOff('0042', [w(40, '0043'), w(10, '0042')], 42 * DAY)).toBe(30)
    // Una vez hecho, se sigue con normalidad.
    expect(daysOff('0042', [w(40, '0042'), w(10, '0042')], 42 * DAY)).toBe(2)
    expect(daysOff('0042', [w(30, '0043', { circuitId: 'suave', exercises: [] }), w(10, '0042')], 40 * DAY)).toBe(30)
    expect(daysOff('0042', [], 40 * DAY)).toBe(0)
  })
  it('propone menos peso cuanto más largo ha sido', () => {
    const ask = (days: number, weight = 60, id = '0042', units: 'kg' | 'lb' = 'kg') => suggestComeback(sets(weight, 10), days, getExercise(id), units, [8, 12])
    expect(ask(20)).toBeNull()
    expect(ask(21)).toEqual({ weight: 50, reps: 8, action: 'vuelta' })
    expect(ask(60)).toEqual({ weight: 40, reps: 8, action: 'vuelta' })
    expect(ask(60, 0, '0077')).toMatchObject({ weight: 0, reps: 7 })
    expect(suggestComeback([], 60, getExercise('0042'), 'kg')).toBeNull()
  })
  it('nunca pide menos que la barra sola', () => {
    for (const days of [21, 60]) expect(suggestComeback(sets(20, 10), days, getExercise('0122'), 'kg', [6, 10])).toMatchObject({ weight: 20, reps: 6 })
  })
})

describe('me ha sobrado', () => {
  const ask = (id: string, weight: number, reps: number, range: [number, number] = [6, 10], units: 'kg' | 'lb' = 'kg') =>
    suggestNext([{ id: 'a', weight, reps, rpe: null }], getExercise(id), { goal: 'hipertrofia', units }, range, true)
  it('sube el peso sin esperar a completar el rango', () => {
    expect(ask('0122', 20, 6)).toEqual({ weight: 25, reps: 6, action: 'sobrado' })
    expect(ask('0042', 60, 7)).toEqual({ weight: 65, reps: 6, action: 'sobrado' })
    expect(ask('0042', 40, 7)).toEqual({ weight: 42.5, reps: 6, action: 'sobrado' })
  })
  it('con mancuernas muy ligeras no dobla el peso de golpe', () => {
    expect(ask('0055', 2, 10, [10, 15])).toEqual({ weight: 2, reps: 13, action: 'sobrado' })
    expect(ask('0055', 2, 18, [10, 15])).toMatchObject({ weight: 4, reps: 10 })
  })
  it('sin peso, más repeticiones o más tiempo', () => {
    expect(ask('0077', 0, 10, [8, 15])).toMatchObject({ weight: 0, reps: 13 })
    expect(ask('g01', 0, 30, [20, 40])).toMatchObject({ reps: 45 })
    expect(ask('0077', 0, 25, [8, 15])).toMatchObject({ action: 'dominado' })
  })
  it('solo cuenta lo que dijo la última vez, no en semanas suaves', () => {
    const w = (at: number, easy: boolean, light = false): Workout => {
      const entry = newEntry('0042', 60, 1)
      return { name: '', startedAt: at, endedAt: at, light, exercises: [{ ...entry, easy, sets: entry.sets.map((s) => ({ ...s, weight: 60, reps: 8, done: true })) }] }
    }
    expect(wasEasy('0042', [w(2, true), w(1, false)])).toBe(true)
    expect(wasEasy('0042', [w(2, false), w(1, true)])).toBe(false)
    expect(wasEasy('0042', [w(2, false, true), w(1, true)])).toBe(true)
    expect(wasEasy('0043', [w(1, true)])).toBe(false)
  })
})
