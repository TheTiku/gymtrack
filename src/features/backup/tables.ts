import { BODY_METRICS, bodyProblem, METRIC_IDS, type BodyEntry, type BodyValues } from '@/features/body/model'
import { EXERCISES, getExercise } from '@/features/exercises/catalog'
import type { SavedWorkout, Workout, WorkoutExercise } from '@/features/workout/model'
import { dayKey, isPastDay } from '@/lib/time'
import { parseNumber } from '@/lib/units'
import { ImportError, type Incoming } from './backup'
import { parseDay, parseTable, toCsv } from './csv'

const WORKOUT_COLUMNS = [
  'fecha',
  'hora',
  'duracion_min',
  'entreno',
  'ejercicio',
  'serie',
  'tipo',
  'peso_kg',
  'repeticiones',
  'rpe',
  'notas',
]
const WARMUP = 'calentamiento'
const DEFAULT_REST = 90

const minuteOf = (at: number) => Math.floor(at / 60_000)
const kilos = (n: number | null) => (n === null ? null : Math.round(n * 100) / 100)

/** Una fila por serie hecha, del entreno más antiguo al más reciente. */
export function workoutsToCsv(workouts: SavedWorkout[]): string {
  const rows = workouts.toSorted((a, b) => a.startedAt - b.startedAt).flatMap((w) => {
    const start = new Date(w.startedAt)
    const time = `${String(start.getHours()).padStart(2, '0')}:${String(start.getMinutes()).padStart(2, '0')}`
    const minutes = w.endedAt === null ? null : Math.round((w.endedAt - w.startedAt) / 60_000)
    return w.exercises.flatMap((e) =>
      e.sets
        .filter((s) => s.done)
        .map((s, i) => [
          dayKey(start),
          time,
          minutes,
          w.name,
          getExercise(e.exerciseId).name,
          i + 1,
          s.warmup ? WARMUP : 'efectiva',
          kilos(s.weight),
          s.reps,
          s.rpe,
          i === 0 ? e.notes : '',
        ]),
    )
  })
  return toCsv([WORKOUT_COLUMNS, ...rows])
}

const bodyColumn = (metric: keyof typeof BODY_METRICS) => (metric === 'peso' ? 'peso_kg' : `${metric}_cm`)

export const bodyToCsv = (entries: BodyEntry[]) =>
  toCsv([
    ['fecha', ...METRIC_IDS.map(bodyColumn)],
    ...entries
      .toSorted((a, b) => a.date.localeCompare(b.date))
      .map(({ date, values }) => [date, ...METRIC_IDS.map((m) => kilos(values[m] ?? null))]),
  ])

export interface CsvResult {
  incoming: Incoming
  /** Filas que no se entienden, por ejemplo por un ejercicio que no está en la app. */
  skippedRows: number
  /** Entrenos que ya estaban: no se duplican. */
  alreadySaved: number
}

/** Número dentro de un margen; null si está vacío y undefined si no vale. */
function numberIn(value: string | undefined, max: number): number | null | undefined {
  if (!value) return null
  const n = parseNumber(value)
  return n !== null && n <= max ? n : undefined
}

export function importCsv(source: string, saved: { workouts: SavedWorkout[]; body: BodyEntry[] }): CsvResult {
  const { columns, rows } = parseTable(source)
  const has = (...names: string[]) => names.every((n) => columns.includes(n))
  if (has('fecha', 'ejercicio', 'repeticiones')) return importWorkouts(rows, saved.workouts)
  if (has('fecha') && METRIC_IDS.some((m) => columns.includes(bodyColumn(m)))) return importBody(rows, saved.body)
  throw new ImportError('No se reconocen las columnas. Exporta un CSV desde aquí para ver el formato que necesita.')
}

function importWorkouts(rows: Record<string, string>[], saved: SavedWorkout[]): CsvResult {
  const byName = new Map(EXERCISES.map((e) => [e.name.toLowerCase(), e.id]))
  const taken = new Set(saved.map((w) => minuteOf(w.startedAt)))
  const workouts = new Map<string, Workout>()
  const repeated = new Set<string>()
  const lastSet = new Map<WorkoutExercise, number>()
  let skippedRows = 0

  for (const row of rows) {
    const day = parseDay(row.fecha ?? '')
    // Excel puede añadir los segundos o quitar el primer cero.
    const time = /^(\d{1,2}):(\d{2})/.exec(row.hora || '12:00')
    const exerciseId = byName.get((row.ejercicio ?? '').toLowerCase())
    const reps = numberIn(row.repeticiones, 1000)
    const weight = numberIn(row.peso_kg, 2000)
    const rpe = numberIn(row.rpe, 10)
    const startedAt = day && time ? new Date(`${day}T${time[1]!.padStart(2, '0')}:${time[2]}`).getTime() : NaN
    if (Number.isNaN(startedAt) || !isPastDay(day!) || !exerciseId || !reps || !Number.isInteger(reps) || weight === undefined || rpe === undefined) {
      skippedRows++
      continue
    }
    const name = row.entreno || 'Entreno'
    const key = `${startedAt}|${name}`
    if (taken.has(minuteOf(startedAt))) {
      repeated.add(key)
      continue
    }

    let workout = workouts.get(key)
    if (!workout) {
      const minutes = numberIn(row.duracion_min, 24 * 60) || 60
      workout = { name, startedAt, endedAt: startedAt + minutes * 60_000, exercises: [] }
      workouts.set(key, workout)
    }
    // El mismo ejercicio puede repetirse en un entreno: la numeración vuelve a empezar.
    const serie = Number(row.serie) || Infinity
    let entry = workout.exercises.at(-1)
    if (entry?.exerciseId !== exerciseId || serie <= (lastSet.get(entry) ?? 0)) {
      entry = {
        id: crypto.randomUUID(),
        exerciseId,
        notes: row.notas ?? '',
        restSeconds: DEFAULT_REST,
        linkedToNext: false,
        sets: [],
      }
      workout.exercises.push(entry)
    }
    if (serie !== Infinity) lastSet.set(entry, serie)
    entry.sets.push({ id: crypto.randomUUID(), warmup: row.tipo?.toLowerCase() === WARMUP, weight, reps, rpe, done: true })
  }
  return {
    incoming: { workouts: [...workouts.values()].map((data) => ({ id: crypto.randomUUID(), data })) },
    skippedRows,
    alreadySaved: repeated.size,
  }
}

function importBody(rows: Record<string, string>[], saved: BodyEntry[]): CsvResult {
  const days = new Map<string, BodyValues>()
  let skippedRows = 0
  for (const row of rows) {
    const date = parseDay(row.fecha ?? '')
    const values = METRIC_IDS.map((m) => [m, numberIn(row[bodyColumn(m)], 500)] as const)
    const found = Object.fromEntries(values.filter(([, v]) => v)) as BodyValues
    if (!date || !isPastDay(date) || values.some(([, v]) => v === undefined) || !Object.keys(found).length || bodyProblem(found, 'kg')) {
      skippedRows++
      continue
    }
    // Se conserva lo que ya hubiera de ese día y no esté en el archivo.
    const before = days.get(date) ?? saved.find((e) => e.date === date)?.values
    days.set(date, { ...before, ...found })
  }
  return {
    incoming: { body_entries: [...days].map(([id, data]) => ({ id, data })) },
    skippedRows,
    alreadySaved: 0,
  }
}
