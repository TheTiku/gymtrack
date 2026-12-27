import type { Units } from '@/features/profile/profile'
import { MEASURE, measureOf } from '@/features/exercises/catalog'
import { formatVolume, formatWeight } from '@/lib/units'
import { workingSets, type Workout, type WorkingSet } from './model'
import { estimate1RM } from './progression'

export type RecordKind = 'peso' | 'reps' | 'volumen' | '1rm'

const RECORD_LABEL: Record<RecordKind, string> = {
  peso: 'Peso máximo',
  '1rm': 'Máximo estimado',
  reps: 'Más repeticiones',
  volumen: 'Peso total',
}
/** En los que se cuentan por tiempo, "Más tiempo" en vez de "Más repeticiones". */
export const recordLabel = (kind: RecordKind, exerciseId: string) =>
  kind === 'reps' ? MEASURE[measureOf(exerciseId)].record : RECORD_LABEL[kind]

export interface PersonalRecord {
  exerciseId: string
  setId: string
  kind: RecordKind
  set: WorkingSet
  /** kg para peso, volumen y 1RM; repeticiones para reps. */
  value: number
}

/** "12 con 60 kg", "102,5 kg"… */
export function formatRecord({ kind, value, set }: Pick<PersonalRecord, 'kind' | 'value' | 'set'>, units: Units, exerciseId: string) {
  if (kind === 'reps') {
    const measure = measureOf(exerciseId)
    const count = measure === 'reps' && set.weight > 0 ? value : `${value} ${MEASURE[measure].short}`
    return set.weight > 0 ? `${count} con ${formatWeight(set.weight, units)}` : count
  }
  return kind === 'volumen' ? formatVolume(value, units) : formatWeight(Math.round(value * 10) / 10, units)
}

/** Evita falsos récords por redondeo al convertir libras. */
const beats = (value: number, best: number) => value > best + 0.01

/** Mejores marcas de un ejercicio hasta un momento dado. */
interface Marks {
  weight: number
  oneRm: number
  volume: number
  /** Más repeticiones hechas con cada peso. */
  reps: Map<number, number>
}
type MarkBook = Map<string, Marks>

/**
 * Récords de un entreno, serie a serie, frente a las marcas anteriores, que quedan
 * actualizadas. La primera vez que se hace un ejercicio solo sirve de referencia.
 */
function recordsAgainst(book: MarkBook, workout: Workout, only?: string): PersonalRecord[] {
  const records: PersonalRecord[] = []

  for (const exerciseId of new Set(workout.exercises.map((e) => e.exerciseId))) {
    if (only && exerciseId !== only) continue
    const sets = workout.exercises.filter((e) => e.exerciseId === exerciseId).flatMap(workingSets)
    if (sets.length === 0) continue
    const isFirstTime = !book.has(exerciseId)
    const marks = book.get(exerciseId) ?? { weight: 0, oneRm: 0, volume: 0, reps: new Map<number, number>() }
    book.set(exerciseId, marks)
    let volume = 0

    for (const set of sets) {
      const add = (kind: RecordKind, value: number) => {
        if (!isFirstTime) records.push({ exerciseId, setId: set.id, kind, set, value })
      }

      if (beats(set.weight, marks.weight)) add('peso', set.weight)

      const oneRm = estimate1RM(set.weight, set.reps) ?? 0
      if (marks.oneRm && beats(oneRm, marks.oneRm)) add('1rm', oneRm)

      // Más repeticiones que nunca con ese peso o uno mayor.
      let bestReps = 0
      for (const [weight, reps] of marks.reps) if (weight >= set.weight - 0.01) bestReps = Math.max(bestReps, reps)
      if (bestReps > 0 && set.reps > bestReps) add('reps', set.reps)

      const before = volume
      volume += set.weight * set.reps
      if (marks.volume > 0 && !beats(before, marks.volume) && beats(volume, marks.volume)) add('volumen', volume)

      marks.weight = Math.max(marks.weight, set.weight)
      marks.oneRm = Math.max(marks.oneRm, oneRm)
      marks.reps.set(set.weight, Math.max(marks.reps.get(set.weight) ?? 0, set.reps))
    }
    marks.volume = Math.max(marks.volume, volume)
  }
  return records
}

/** Con `only` se mira un solo ejercicio, que es mucho más rápido con años de historial. */
export function findRecords(workout: Workout, earlier: Workout[], only?: string): PersonalRecord[] {
  const book: MarkBook = new Map()
  for (const w of earlier) recordsAgainst(book, w, only)
  return recordsAgainst(book, workout, only)
}

/** Récords de cada entreno en una sola pasada. Van del más antiguo al más reciente. */
export function recordsOfEach<T extends Workout>(oldestFirst: T[]): { workout: T; records: PersonalRecord[] }[] {
  const book: MarkBook = new Map()
  return oldestFirst.map((workout) => ({ workout, records: recordsAgainst(book, workout) }))
}

/** El más importante de cada ejercicio: varios a la vez del mismo solo confunden. Lo levantado de verdad va antes que un cálculo. */
export function mainRecords(records: PersonalRecord[]): PersonalRecord[] {
  const best = bestRecords(records)
  const byExercise = new Map<string, PersonalRecord>()
  for (const kind of ['peso', 'reps', '1rm', 'volumen'])
    for (const r of best) if (r.kind === kind && !byExercise.has(r.exerciseId)) byExercise.set(r.exerciseId, r)
  return [...byExercise.values()]
}

/** Un solo récord por ejercicio y tipo, el mejor, para los resúmenes. */
export function bestRecords(records: PersonalRecord[]): PersonalRecord[] {
  const best = new Map<string, PersonalRecord>()
  for (const r of records) {
    const key = `${r.exerciseId}/${r.kind}`
    const current = best.get(key)
    if (!current || r.value > current.value) best.set(key, r)
  }
  return [...best.values()]
}
