import { describeSets } from '@/features/workout/SetSummary'
import { previousLike } from '@/features/workout/model'
import { weightTrend } from '@/features/body/model'
import { lastNote, mostUsed } from '@/features/workout/model'
import { routineFromWorkout } from '@/features/routines/model'
import { cleaned, moveEntry, repeatWorkout, replaceEntry } from '@/features/workout/edits'
import { platesFor } from '@/features/workout/plates'
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { EXERCISES, filterExercises, getExercise, similarTo } from '@/features/exercises/catalog'
import { addSet, finished, newEntry, patchSet, removeEntry, supersetLabels } from '@/features/workout/edits'
import type { WorkingSet, Workout, WorkoutSet } from '@/features/workout/model'
import { startWeight, startWeightText } from '@/features/workout/startWeight'
import { isUnloaded } from '@/features/exercises/catalog'
import { estimate1RM, proposedValues, suggestNext } from '@/features/workout/progression'
import { bestRecords, findRecords } from '@/features/workout/records'
import { clock, dayKey, duration, monthGrid, weekDays } from '@/lib/time'
import { formatWeight, fromKg, parseNumber, toKg } from '@/lib/units'

const BENCH = '0042'
let n = 0
const ws = (weight: number, reps: number, rpe: number | null = null): WorkingSet => ({ id: `s${n++}`, weight, reps, rpe })
const set = (weight: number | null, reps: number | null, extra: Partial<WorkoutSet> = {}): WorkoutSet => ({
  id: `s${n++}`, warmup: false, weight, reps, rpe: null, done: true, ...extra,
})
const workout = (...exercises: [string, WorkoutSet[]][]): Workout => ({
  name: '', startedAt: 0, endedAt: 1,
  exercises: exercises.map(([id, sets]) => ({ ...newEntry(id, 90, 0), sets })),
})

describe('1RM estimado', () => {
  it('usa Epley', () => {
    expect(estimate1RM(100, 1)).toBe(100)
    expect(estimate1RM(100, 10)).toBeCloseTo(133.33, 2)
  })
  it('no inventa un valor sin peso o con demasiadas repeticiones', () => {
    expect(estimate1RM(0, 10)).toBeNull()
    expect(estimate1RM(50, 0)).toBeNull()
    expect(estimate1RM(50, 13)).toBeNull()
  })
})

describe('sobrecarga progresiva', () => {
  const kg = { goal: 'hipertrofia', units: 'kg' } as const
  const bench = getExercise(BENCH)
  it('sube el peso al completar el rango en todas las series', () => {
    expect(suggestNext([ws(60, 12), ws(60, 12)], bench, kg)).toEqual({ weight: 62.5, reps: 8, action: 'mas_peso' })
    expect(suggestNext([ws(100, 12)], getExercise('0122'), kg)?.weight).toBe(105)
  })
  it('si falta alguna serie, pide una repetición más con el mismo peso', () => {
    expect(suggestNext([ws(60, 12), ws(60, 10)], bench, kg)).toEqual({ weight: 60, reps: 11, action: 'mas_reps' })
  })
  it('ignora las series más ligeras', () => {
    expect(suggestNext([ws(40, 5), ws(60, 12)], bench, kg)?.action).toBe('mas_peso')
  })
  it('consolida si la última vez fue al límite', () => {
    expect(suggestNext([ws(60, 9, 10), ws(60, 8, 9.5)], bench, kg)).toEqual({ weight: 60, reps: 8, action: 'repetir' })
  })
  it('el rango depende del objetivo', () => {
    expect(suggestNext([ws(100, 6)], bench, { goal: 'fuerza', units: 'kg' })).toMatchObject({ weight: 102.5, reps: 3 })
  })
  it('con pesos muy pequeños exige más margen antes de subir', () => {
    const raise = getExercise('0018')
    expect(suggestNext([ws(4, 12)], raise, kg)?.action).toBe('mas_reps')
    expect(suggestNext([ws(4, 15)], raise, kg)).toMatchObject({ weight: 6, action: 'mas_peso' })
  })
  it('con peso corporal suma repeticiones', () => {
    expect(suggestNext([ws(0, 20)], getExercise('0077'), kg)).toEqual({ weight: 0, reps: 21, action: 'mas_reps' })
  })
  it('en libras propone pesos redondos', () => {
    const next = suggestNext([ws(toKg(135, 'lb'), 12)], bench, { goal: 'hipertrofia', units: 'lb' })!
    expect(fromKg(next.weight, 'lb')).toBe(140)
  })
  it('sin historial no sugiere nada', () => expect(suggestNext([], bench, kg)).toBeNull())
})

describe('valores propuestos', () => {
  const suggestion = { weight: 60, reps: 10, action: 'mas_reps' } as const
  it('parte de la sugerencia y sigue lo hecho hoy', () => {
    const empty = set(null, null, { done: false })
    expect(proposedValues([empty], 0, suggestion, 'kg')).toEqual({ weight: 60, reps: 10 })
    expect(proposedValues([set(60, 9), empty], 1, suggestion, 'kg')).toEqual({ weight: 60, reps: 10 })
    expect(proposedValues([set(50, 12), empty], 1, suggestion, 'kg')).toEqual({ weight: 50, reps: 12 })
    expect(proposedValues([empty], 0, null, 'kg')).toEqual({ weight: null, reps: null })
  })
  it('calienta con la mitad del peso', () => {
    expect(proposedValues([set(null, null, { warmup: true })], 0, suggestion, 'kg')).toEqual({ weight: 30, reps: 10 })
  })
})

describe('récords', () => {
  const past = [workout([BENCH, [set(60, 10), set(60, 8)]])]
  const kinds = (w: Workout, earlier = past) => findRecords(w, earlier).map((r) => r.kind)
  it('la primera vez no hay récords', () => expect(kinds(workout([BENCH, [set(200, 5)]]), [])).toEqual([]))
  it('igualar no es récord', () => expect(kinds(workout([BENCH, [set(60, 10)]]))).toEqual([]))
  it('detecta peso y 1RM', () => {
    expect(kinds(workout([BENCH, [set(70, 1)]]))).toEqual(['peso'])
    expect(kinds(workout([BENCH, [set(70, 8)]]))).toEqual(['peso', '1rm'])
  })
  it('detecta repeticiones con el mismo peso, pero no bajando mucho el peso con las mismas', () => {
    expect(kinds(workout([BENCH, [set(60, 11)]]))).toEqual(['1rm', 'reps'])
    expect(kinds(workout([BENCH, [set(40, 10)]]))).toEqual([])
  })
  it('el volumen se celebra una sola vez, al superarlo', () => {
    const records = findRecords(workout([BENCH, [set(60, 10), set(60, 8), set(60, 8), set(60, 8)]]), past)
    expect(records).toHaveLength(1)
    expect(records[0]).toMatchObject({ kind: 'volumen', value: 1560 })
  })
  it('no cuenta calentamientos ni series sin hacer', () => {
    expect(kinds(workout([BENCH, [set(100, 5, { warmup: true }), set(100, 5, { done: false })]]))).toEqual([])
  })
  it('funciona con peso corporal', () => {
    expect(kinds(workout(['0077', [set(null, 15)]]), [workout(['0077', [set(null, 12)]])])).toEqual(['reps'])
  })
  it('el resumen conserva solo el mejor de cada tipo', () => {
    const all = findRecords(workout([BENCH, [set(70, 1), set(80, 1)]]), past)
    expect(bestRecords(all).filter((r) => r.kind === 'peso')).toMatchObject([{ value: 80 }])
  })
})

describe('edición del entreno', () => {
  const trio = () => {
    const w = workout(['a', [set(1, 1)]], ['b', [set(1, 1)]], ['c', [set(1, 1)]])
    w.exercises[0]!.linkedToNext = true
    return w
  }
  it('etiqueta superseries', () => {
    expect(supersetLabels(trio().exercises)).toEqual(['A', 'A', null])
  })
  it('un enlace sin ejercicio siguiente no forma superserie', () => {
    const w = trio()
    w.exercises[2]!.linkedToNext = true
    expect(supersetLabels(w.exercises)).toEqual(['A', 'A', null])
  })
  it('quitar el final de una superserie no engancha el siguiente', () => {
    const w = trio()
    expect(supersetLabels(removeEntry(w, w.exercises[1]!.id).exercises)).toEqual([null, null])
  })
  it('al terminar guarda solo lo hecho', () => {
    const w = trio()
    w.exercises[1]!.sets = [set(1, 1, { done: false })]
    w.exercises[2]!.sets.push(set(1, 1, { done: false }))
    const saved = finished(w, 99)
    expect(saved.endedAt).toBe(99)
    expect(saved.exercises.map((e) => [e.exerciseId, e.sets.length, e.linkedToNext])).toEqual([['a', 1, false], ['c', 1, false]])
  })
  it('añade calentamientos delante y modifica una serie', () => {
    let w = workout(['a', [set(1, 1)]])
    const id = w.exercises[0]!.id
    w = addSet(w, id, true)
    expect(w.exercises[0]!.sets.map((s) => s.warmup)).toEqual([true, false])
    w = patchSet(w, id, w.exercises[0]!.sets[0]!.id, { reps: 5 })
    expect(w.exercises[0]!.sets.map((s) => s.reps)).toEqual([5, 1])
  })
})

describe('catálogo', () => {
  it('no repite identificadores y cada ejercicio tiene sus dos ilustraciones', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length)
    for (const e of EXERCISES) for (const k of [1, 2]) expect(existsSync(`public/exercises/${e.id}-${k}.svg`)).toBe(true)
  })
  it('busca sin tildes ni orden, y combina filtros', () => {
    const find = (f: object) => filterExercises({ query: '', muscle: '', equipment: '', ...f }).map((e) => e.id)
    expect(find({ query: 'barra BICEPS' })).toContain('0211')
    expect(find({ muscle: 'triceps', equipment: 'polea' }).slice(0, 2)).toEqual(['0205', '0206'])
    expect(find({ query: 'zzz' })).toEqual([])
  })
})

describe('formatos', () => {
  it('convierte y lee números', () => {
    expect(formatWeight(62.5, 'kg')).toBe('62,5\u00a0kg')
    expect(formatWeight(toKg(135, 'lb'), 'lb')).toBe('135\u00a0lb')
    expect(parseNumber('62,5')).toBe(62.5)
    expect(parseNumber('62.')).toBe(62)
    for (const bad of ['', 'abc', '-5', '1,2,3']) expect(parseNumber(bad)).toBeNull()
  })
  it('muestra tiempos', () => {
    expect(clock(75)).toBe('1:15')
    expect(clock(3675)).toBe('1:01:15')
    expect(duration(75 * 60_000)).toBe('1 h 15 min')
    expect(duration(60 * 60_000)).toBe('1 h')
  })
  it('la semana empieza en lunes y el calendario cubre el mes entero', () => {
    expect(dayKey(weekDays(new Date(2026, 11, 27))[0]!)).toBe('2026-12-21')
    const grid = monthGrid(2026, 1)
    expect([dayKey(grid[0]!), dayKey(grid.at(-1)!), grid.length]).toEqual(['2026-01-26', '2026-03-01', 35])
  })
})

describe('fichas', () => {
  it('hay más de 280 ejercicios y todos tienen pasos y errores comunes', async () => {
    const { DETAILED_IDS, getDetails } = await import('@/features/exercises/details')
    expect(EXERCISES.length).toBeGreaterThan(280)
    expect([...DETAILED_IDS].sort()).toEqual(EXERCISES.map((e) => e.id).sort())
    for (const { id } of EXERCISES) {
      expect(getDetails(id).steps.length, id).toBeGreaterThanOrEqual(3)
      expect(getDetails(id).mistakes.length, id).toBeGreaterThanOrEqual(3)
    }
    expect(new Set(EXERCISES.map((e) => e.name)).size).toBe(EXERCISES.length)
  })
})

it('reparte los discos por lado', () => {
  expect(platesFor(100, 20, 'kg')).toEqual({ side: [25, 15], missing: 0 })
  expect(platesFor(62.5, 20, 'kg')).toEqual({ side: [20, 1.25], missing: 0 })
  expect(platesFor(20, 20, 'kg')).toEqual({ side: [], missing: 0 })
  expect(platesFor(61, 20, 'kg')).toEqual({ side: [20], missing: 1 })
  expect(platesFor(15, 20, 'kg')).toBeNull()
  expect(platesFor(225, 45, 'lb')).toEqual({ side: [45, 45], missing: 0 })
})

describe('cambios de ejercicios', () => {
  const ex = (id: string, linkedToNext = false, done = 0) => ({
    id, exerciseId: id, notes: '', restSeconds: 60, linkedToNext,
    sets: [0, 1, 2].map((i) => ({ id: id + i, warmup: false, weight: 10, reps: 5, rpe: null, done: i < done })),
  })
  const w = { name: 'A', startedAt: 1, endedAt: null, exercises: [ex('a'), ex('b', true), ex('c'), ex('d')] }
  const ids = (x: { exercises: { exerciseId: string }[] }) => x.exercises.map((e) => e.exerciseId).join('')

  it('mueve la superserie entera y respeta los extremos', () => {
    expect(ids(moveEntry(w, 'c', -1))).toBe('bcad')
    expect(ids(moveEntry(w, 'd', -1))).toBe('adbc')
    expect(moveEntry(w, 'd', -1).exercises.map((e) => e.linkedToNext)).toEqual([false, false, true, false])
    expect(moveEntry(w, 'a', -1)).toBe(w)
    expect(moveEntry(w, 'd', 1)).toBe(w)
  })
  it('al cambiar un ejercicio no se pierden las series hechas', () => {
    expect(ids(replaceEntry(w, 'a', 'x'))).toBe('xbcd')
    const half = replaceEntry({ ...w, exercises: [ex('a', false, 2)] }, 'a', 'x')
    expect(ids(half)).toBe('ax')
    expect(half.exercises.map((e) => e.sets.length)).toEqual([2, 1])
  })
  it('repite un entreno sin copiar lo hecho', () => {
    const again = repeatWorkout({ ...w, endedAt: 5 }, 9)
    expect(again).toMatchObject({ name: 'A', startedAt: 9, endedAt: null })
    expect(ids(again)).toBe('abcd')
    expect(again.exercises.flatMap((e) => e.sets).some((s) => s.done || s.weight)).toBe(false)
  })
  it('al corregir quita series y ejercicios vacíos', () => {
    const empty = { ...ex('a'), sets: ex('a').sets.map((s) => ({ ...s, reps: null })) }
    expect(ids(cleaned({ ...w, exercises: [empty, ex('d')] }))).toBe('d')
  })
})

it('el calentamiento sube de peso y baja de repeticiones', () => {
  const s = (warmup: boolean, weight: number | null = null) => ({ id: 'x', warmup, weight, reps: null, rpe: null, done: false })
  const sets = [s(true), s(true), s(true), s(true), s(false, 100)]
  expect([0, 1, 2, 3].map((i) => proposedValues(sets, i, null, 'kg'))).toEqual([
    { weight: 50, reps: 10 },
    { weight: 70, reps: 5 },
    { weight: 85, reps: 3 },
    { weight: 85, reps: 3 },
  ])
  expect(proposedValues([s(true), s(false)], 0, null, 'kg')).toEqual({ weight: null, reps: null })
})

describe('lo aprendido de otros días', () => {
  const ex = (exerciseId: string, notes = '', linkedToNext = false) => ({
    id: exerciseId, exerciseId, notes, restSeconds: 60, linkedToNext,
    sets: [true, false, false].map((warmup, i) => ({ id: String(i), warmup, weight: 10, reps: 5, rpe: null, done: true })),
  })
  const day = (startedAt: number, ...exercises: ReturnType<typeof ex>[]) => ({ name: 'Día', startedAt, endedAt: startedAt + 1, exercises })

  it('recuerda la última nota y los ejercicios más hechos', () => {
    const history = [day(3, ex('b')), day(2, ex('a', ' asiento 4 '), ex('b')), day(1, ex('a', 'asiento 3'), ex('b'))]
    expect(lastNote('a', history)).toEqual({ text: 'asiento 4', at: 2 })
    expect(lastNote('b', history)).toBeNull()
    expect(mostUsed(history)).toEqual(['b', 'a'])
  })
  it('convierte un entreno en rutina', () => {
    const { days, name } = routineFromWorkout(day(1, ex('a', '', true), ex('b', '', true)), [8, 12])
    expect(name).toBe('Día')
    expect(days[0]!.exercises.map((e) => [e.exerciseId, e.sets, e.repRange, e.linkedToNext])).toEqual([
      ['a', 2, [8, 12], true],
      ['b', 2, [8, 12], false],
    ])
  })
})

it('compara con el mismo día de rutina o con los mismos ejercicios', () => {
  const w = (startedAt: number, ids: string, dayId?: string) => ({
    name: 'X', startedAt, endedAt: null, ...(dayId && { dayId }),
    exercises: [...ids].map((exerciseId) => ({ id: exerciseId, exerciseId, notes: '', restSeconds: 0, linkedToNext: false, sets: [] })),
  })
  const history = [w(5, 'ab', 'd1'), w(4, 'c'), w(3, 'ba'), w(2, 'abc', 'd1')]
  expect(previousLike(history[0]!, history)?.startedAt).toBe(3)
  expect(previousLike(w(6, 'xyz', 'd1'), history)?.startedAt).toBe(5)
  expect(previousLike(history[1]!, history)).toBeUndefined()
})

it('la tendencia de peso compara medias de siete días', () => {
  const now = new Date('2026-12-25T23:00').getTime()
  const e = (date: string, peso?: number) => ({ date, values: peso ? { peso } : { cintura: 80 } })
  expect(weightTrend([e('2026-12-25', 80), e('2026-12-19', 81), e('2026-12-18', 82), e('2026-12-12', 84), e('2026-12-11', 99)], now)).toEqual({ average: 80.5, change: -2.5 })
  expect(weightTrend([e('2026-12-25', 80)], now)).toEqual({ average: 80, change: null })
  expect(weightTrend([e('2026-12-01', 80), e('2026-12-25')], now)).toBeNull()
})

it('mirar un solo ejercicio da los mismos récords que mirarlos todos', () => {
  const day = (startedAt: number, kg: number): Workout => ({
    name: 'X', startedAt, endedAt: null,
    exercises: ['a', 'b'].map((exerciseId) => ({
      id: exerciseId, exerciseId, notes: '', restSeconds: 0, linkedToNext: false,
      sets: [{ id: exerciseId + startedAt, warmup: false, weight: kg, reps: 5, rpe: null, done: true }],
    })),
  })
  const all = findRecords(day(3, 60), [day(2, 50), day(1, 40)])
  expect(all.length).toBeGreaterThan(2)
  expect(findRecords(day(3, 60), [day(2, 50), day(1, 40)], 'a')).toEqual(all.filter((r) => r.exerciseId === 'a'))
})

it('resume las series con palabras', () => {
  const s = (weight: number, reps: number) => ({ id: 'x', weight, reps, rpe: null })
  expect(describeSets([s(57, 9), s(57, 9)], 'kg')).toBe('2 series de 9 con 57\u00a0kg')
  expect(describeSets([s(0, 12)], 'kg')).toBe('1 serie de 12')
  expect(describeSets([s(57, 9), s(57, 8), s(60, 6)], 'kg')).toBe('57\u00a0kg × 9, 8 y 60\u00a0kg × 6')
  expect(describeSets([s(0, 12), s(0, 10)], 'kg')).toBe('12, 10 repeticiones')
})

describe('peso para empezar', () => {
  it('orienta en todo lo que lleva peso, sin pasarse', () => {
    for (const e of EXERCISES.filter((x) => x.id !== '0286' && x.id !== '0285')) {
      const kg = startWeight(e, 'kg')
      if (isUnloaded(e)) expect(kg, e.name).toBeNull()
      else {
        expect(kg, e.name).toBeGreaterThan(0)
        expect(kg, e.name).toBeLessThanOrEqual(e.equipment === 'mancuernas' ? 8 : e.equipment === 'maquina' ? 40 : 20)
      }
    }
  })
  it('lo dice según el material y las unidades', () => {
    const text = (id: string, units: 'kg' | 'lb' = 'kg') => startWeightText(getExercise(id), units)?.replaceAll('\u00a0', ' ') ?? null
    expect(text('0122')).toContain('la barra sola (unos 20 kg)')
    expect(text('0124')).toContain('la barra sola (unos 20 kg)')
    expect(text('0211')).toContain('una barra ligera (unos 10 kg)')
    expect(text('0018')).toContain('2 kg por mancuerna')
    expect(text('0122', 'lb')).toContain('unos 45 lb')
    expect(text('0077')).toBeNull()
    expect(text('no-existe')).toBeNull()
  })
})

describe('ejercicios por tiempo', () => {
  const s = (reps: number): WorkingSet => ({ id: 'x', weight: 0, reps, rpe: null })
  it('se dicen en segundos o minutos y avanzan de cinco en cinco segundos', () => {
    expect(describeSets([s(30), s(30)], 'kg', 'g01')).toBe('2 series de 30 segundos')
    expect(describeSets([s(20)], 'kg', 'g60')).toBe('1 serie de 20 minutos')
    expect(suggestNext([s(30)], getExercise('g01'), { goal: 'fuerza', units: 'kg' })).toMatchObject({ reps: 35, action: 'mas_reps' })
    expect(suggestNext([s(20)], getExercise('g60'), { goal: 'fuerza', units: 'kg' })).toMatchObject({ reps: 21 })
  })
})

it('propone parecidos del mismo músculo, sin repetir ni proponer difíciles a quien empieza', () => {
  for (const e of EXERCISES) {
    const similar = similarTo(e)
    expect(similar.length, e.name).toBeGreaterThan(0)
    expect(new Set([e.id, ...similar.map((x) => x.id)]).size).toBe(similar.length + 1)
    for (const x of similar) expect(x.primary).toBe(e.primary)
  }
})

describe('uso real', () => {
  const find = (query: string) => filterExercises({ query, muscle: '', equipment: '' }).map((e) => e.name)
  it('encuentra los ejercicios como los llama la gente', () => {
    for (const query of [
      'sentadillas', 'abdominales', 'pesas', 'peck deck', 'remo gironda', 'lunges', 'soleo', 'abductor', 'deltoides', 'dorsal', 'dorsales', 'lumbares',
      'oblicuos', 'trapecios', 'squat', 'deadlift', 'bench press', 'pull up', 'push ups', 'sit up', 'caminar', 'sentadilla libre', 'press francés', 'vuelos', 'mariposa', 'BÍCEPS',
    ])
      expect(find(query).length, query).toBeGreaterThan(0)
    expect(find('sentadillas')[0]).toMatch(/sentadilla/i)
    expect(find('zzz')).toEqual([])
  })
  it('sin peso, llega un momento en que ya basta de sumar', () => {
    const flat = (reps: number) => [{ id: '', weight: 0, reps, rpe: null }]
    const ask = (id: string, reps: number, range: [number, number]) => suggestNext(flat(reps), getExercise(id), { goal: 'hipertrofia', units: 'kg' }, range)
    expect(ask('0077', 24, [8, 15])).toMatchObject({ reps: 25, action: 'mas_reps' })
    expect(ask('0077', 25, [8, 15])).toMatchObject({ reps: 25, action: 'dominado' })
    expect(ask('g01', 90, [20, 40])).toMatchObject({ reps: 90, action: 'dominado' })
  })
})
