import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { deleteRecord, getRecord, updateRecord } from '@/db/local'
import { EQUIPMENT, EXERCISES, getExercise, isUnloaded, type Equipment } from '@/features/exercises/catalog'
import { generateRoutine, type Level } from '@/features/routines/generator'
import { copyRoutine, moveExercise, newDay, newRoutineExercise, nextRoutineDay, type SavedRoutine } from '@/features/routines/model'
import { routineFromTemplate, TEMPLATES } from '@/features/routines/templates'
import { workoutFromDay } from '@/features/workout/edits'
import { proposedValues, suggestNext } from '@/features/workout/progression'
import type { Workout } from '@/features/workout/model'

const known = new Set(EXERCISES.map((e) => e.id))
const day = (name: string, ...ids: string[]) => newDay(name, ids.map((id) => newRoutineExercise(id, 3, [8, 12], 90)))
const routine = (id: string, createdAt: number, ...days: ReturnType<typeof day>[]): SavedRoutine => ({ id, name: id, createdAt, days })
const done = (r: SavedRoutine, i: number): Workout => ({ ...workoutFromDay(r.id, r.days[i]!, 0), endedAt: 1 })

it('las plantillas solo usan ejercicios que existen, sin repetir en un día', () => {
  expect(TEMPLATES).toHaveLength(4)
  for (const t of TEMPLATES)
    for (const d of routineFromTemplate(t).days) {
      const ids = d.exercises.map((e) => e.exerciseId)
      expect(ids.filter((id) => !known.has(id)), t.id).toEqual([])
      expect(new Set(ids).size).toBe(ids.length)
      for (const e of d.exercises) {
        expect(e.sets).toBeGreaterThan(0)
        expect(e.repRange[0]).toBeLessThanOrEqual(e.repRange[1])
        expect(e.restSeconds).toBeGreaterThan(0)
      }
    }
})

describe('generador', () => {
  const extras = (Object.keys(EQUIPMENT) as Equipment[]).filter((e) => e !== 'corporal')
  const subsets = Array.from({ length: 2 ** extras.length }, (_, bits) => extras.filter((_, i) => bits & (1 << i)))

  it('cualquier combinación da días válidos con el material y el nivel pedidos', () => {
    const wrong: string[] = []
    for (const equipment of subsets)
      for (const goal of ['fuerza', 'hipertrofia', 'perdida_grasa'] as const)
        for (const level of ['principiante', 'intermedio', 'avanzado'] as Level[])
          for (const days of [2, 3, 4, 5, 6]) {
            const result = generateRoutine({ goal, level, equipment, days })
            // Son miles de rutinas: se juntan los fallos y se comprueba una vez, que es mucho más rápido.
            const label = `${goal} ${level} ${days} [${equipment}]`
            if (result.days.length !== days) wrong.push(`${label}: ${result.days.length} días`)
            for (const d of result.days) {
              const ids = d.exercises.map((e) => e.exerciseId)
              if (ids.length < 4) wrong.push(`${label} ${d.name}: ${ids.length} ejercicios`)
              if (new Set(ids).size !== ids.length) wrong.push(`${label} ${d.name}: repetidos`)
              for (const id of ids) {
                const { equipment: needed } = known.has(id) ? getExercise(id) : { equipment: null }
                if (needed !== 'corporal' && !(needed && equipment.includes(needed))) wrong.push(`${label} ${d.name}: ${id}`)
              }
            }
          }
    expect(wrong).toEqual([])
  })
  it('no propone peso muerto ni dominadas a principiantes', () => {
    const ids = generateRoutine({ goal: 'fuerza', level: 'principiante', equipment: extras, days: 4 }).days.flatMap((d) =>
      d.exercises.map((e) => e.exerciseId),
    )
    expect(ids).not.toContain('0099')
    expect(ids).not.toContain('0087')
  })
  it('el objetivo cambia repeticiones y descanso', () => {
    const first = (goal: 'fuerza' | 'perdida_grasa') =>
      generateRoutine({ goal, level: 'intermedio', equipment: extras, days: 4 }).days[0]!.exercises[0]!
    expect(first('fuerza')).toMatchObject({ repRange: [3, 6], restSeconds: 180 })
    expect(first('perdida_grasa')).toMatchObject({ repRange: [8, 12], restSeconds: 90 })
  })
})

describe('próximo entreno', () => {
  const a = routine('a', 1, day('A1', '0042'), day('A2', '0122'), day('vacío'))
  const b = routine('b', 2, day('B1', '0042'))
  it('sin historial, el primer día de la rutina más nueva', () => {
    expect(nextRoutineDay([b, a], [])?.day.name).toBe('B1')
    expect(nextRoutineDay([], [])).toBeNull()
    expect(nextRoutineDay([routine('c', 3, day('vacío'))], [])).toBeNull()
  })
  it('sigue la última rutina usada y vuelve a empezar, saltando días vacíos', () => {
    expect(nextRoutineDay([b, a], [done(a, 0)])?.day.name).toBe('A2')
    expect(nextRoutineDay([b, a], [done(a, 1), done(a, 0)])?.day.name).toBe('A1')
  })
  it('ignora entrenos libres y rutinas borradas', () => {
    const free: Workout = { name: '', startedAt: 0, endedAt: 1, exercises: [] }
    expect(nextRoutineDay([a], [free, done(b, 0), done(a, 0)])?.day.name).toBe('A2')
  })
})

describe('mover ejercicios', () => {
  // Mayúscula = enlazado con el siguiente.
  const list = (text: string) =>
    [...text].map((c) => ({ ...newRoutineExercise(c.toLowerCase(), 3, [8, 12], 90), id: c.toLowerCase(), linkedToNext: c !== c.toLowerCase() }))
  const move = (text: string, from: number, to: number) =>
    moveExercise(list(text), from, to).map((e) => (e.linkedToNext ? e.id.toUpperCase() : e.id)).join('')
  it('cuida las superseries', () => {
    expect(move('abc', 0, 2)).toBe('bca')
    expect(move('Abc', 0, 1)).toBe('Bac') // orden dentro de la superserie
    expect(move('Abc', 0, 2)).toBe('bca') // sale: se deshace
    expect(move('Abc', 1, 2)).toBe('acb') // sale el último
    expect(move('ABcd', 1, 3)).toBe('Acdb') // sale el del medio: siguen los otros
    expect(move('cAb', 0, 1)).toBe('ACb') // cae en medio: se une
    expect(move('cAb', 0, 2)).toBe('Abc')
    expect(move('cAb', 2, 0)).toBe('bca')
  })
})

it('duplicar crea una copia independiente', () => {
  const original = routine('a', 1, day('A1', '0042'))
  const copy = copyRoutine(original, 'Copia')
  expect(copy.name).toBe('Copia')
  expect(copy.days[0]!.id).not.toBe(original.days[0]!.id)
  expect(copy.days[0]!.exercises[0]!.id).not.toBe(original.days[0]!.exercises[0]!.id)
  expect(copy.days[0]!.exercises[0]).toMatchObject({ exerciseId: '0042', sets: 3 })
})

it('un entreno desde rutina respeta series, descanso y repeticiones', () => {
  const w = workoutFromDay('r', day('A', '0042'), 5)
  expect(w).toMatchObject({ name: 'A', routineId: 'r', startedAt: 5 })
  expect(w.exercises[0]).toMatchObject({ restSeconds: 90, repRange: [8, 12] })
  expect(w.exercises[0]!.sets).toHaveLength(3)
  expect(proposedValues(w.exercises[0]!.sets, 0, null, 'kg', 8)).toEqual({ weight: null, reps: 8 })
})

it('la sobrecarga usa las repeticiones de la rutina, no las del perfil', () => {
  const last = [{ id: '1', weight: 100, reps: 5, rpe: null }]
  const context = { goal: 'hipertrofia', units: 'kg' } as const
  expect(suggestNext(last, getExercise('0042'), context, [3, 5])).toMatchObject({ weight: 102.5, reps: 3 })
})

it('una rutina borrada deja de leerse, pero queda pendiente de sincronizar', async () => {
  await updateRecord('routines', 'yo', 'r', () => ({ name: 'x' }))
  await deleteRecord('routines', 'yo', 'r')
  expect(await getRecord('routines', 'yo', 'r')).toBeUndefined()
})

it('lo que se hace sin peso nunca pide solo 3 repeticiones', () => {
  for (const equipment of [[], ['banda'], ['mancuernas']] as Equipment[][])
    for (const level of ['principiante', 'intermedio', 'avanzado'] as const)
      for (const e of generateRoutine({ goal: 'fuerza', days: 4, level, equipment }).days.flatMap((d) => d.exercises))
        if (isUnloaded(getExercise(e.exerciseId))) expect(e.repRange[0], getExercise(e.exerciseId).name).toBeGreaterThanOrEqual(8)
})
