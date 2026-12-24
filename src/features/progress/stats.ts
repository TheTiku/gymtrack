import { getExercise, type Muscle } from '@/features/exercises/catalog'
import { volumeOf, workingSets, type SavedWorkout, type Workout, type WorkingSet } from '@/features/workout/model'
import { estimate1RM } from '@/features/workout/progression'
import { bestRecords, recordsOfEach, type PersonalRecord, type RecordKind } from '@/features/workout/records'
import { addWeeks, weekKey } from '@/lib/time'

// En todo el archivo, los entrenos llegan del más reciente al más antiguo.

/** Lo mejor de una sesión en cada medida; null si no se puede calcular. */
export interface ExerciseSession {
  workoutId: string
  at: number
  sets: WorkingSet[]
  best: Record<RecordKind, { value: number; set: WorkingSet } | null>
}

const top = (sets: WorkingSet[], measure: (s: WorkingSet) => number | null) => {
  let best: { value: number; set: WorkingSet } | null = null
  for (const set of sets) {
    const value = measure(set)
    if (value && (!best || value > best.value)) best = { value, set }
  }
  return best
}

/** Sesiones de un ejercicio, de la más antigua a la más reciente. */
export function exerciseSessions(exerciseId: string, workouts: SavedWorkout[]): ExerciseSession[] {
  return workouts
    .flatMap((w) => {
      const sets = w.exercises.filter((e) => e.exerciseId === exerciseId).flatMap(workingSets)
      if (sets.length === 0) return []
      const volume = volumeOf(sets)
      return {
        workoutId: w.id,
        at: w.startedAt,
        sets,
        best: {
          '1rm': top(sets, (s) => estimate1RM(s.weight, s.reps)),
          peso: top(sets, (s) => s.weight),
          volumen: volume > 0 ? { value: volume, set: sets[0]! } : null,
          reps: top(sets, (s) => s.reps),
        },
      }
    })
    .reverse()
}

/** Mejor marca de siempre en una medida y la sesión en la que se logró por primera vez. */
export function bestEver(sessions: ExerciseSession[], kind: RecordKind) {
  let best: { value: number; set: WorkingSet; at: number } | null = null
  for (const s of sessions) {
    const mark = s.best[kind]
    if (mark && (!best || mark.value > best.value + 0.01)) best = { ...mark, at: s.at }
  }
  return best
}

/** Ejercicios que se han hecho alguna vez, empezando por el último. */
export function trainedExercises(workouts: Workout[]): { exerciseId: string; at: number }[] {
  const seen = new Map<string, number>()
  for (const w of workouts)
    for (const e of w.exercises)
      if (!seen.has(e.exerciseId) && workingSets(e).length > 0) seen.set(e.exerciseId, w.startedAt)
  return [...seen].map(([exerciseId, at]) => ({ exerciseId, at }))
}

/** Últimos récords, uno por ejercicio y entreno: el del tipo más significativo. */
export function latestRecords(workouts: SavedWorkout[], limit: number) {
  const found: (PersonalRecord & { workoutId: string; at: number })[] = []
  for (const { workout, records } of recordsOfEach(workouts.toReversed()).reverse()) {
    if (found.length >= limit) break
    const best = bestRecords(records)
    const byExercise = new Map<string, PersonalRecord>()
    for (const kind of ['peso', '1rm', 'reps', 'volumen'])
      for (const r of best) if (r.kind === kind && !byExercise.has(r.exerciseId)) byExercise.set(r.exerciseId, r)
    for (const r of byExercise.values()) found.push({ ...r, workoutId: workout.id, at: workout.startedAt })
  }
  return found.slice(0, limit)
}

/** Series de trabajo por músculo: una entera para el principal y media para los secundarios. */
export function muscleSets(workouts: Workout[]): Map<Muscle, number> {
  const totals = new Map<Muscle, number>()
  const add = (muscle: Muscle, sets: number) => totals.set(muscle, (totals.get(muscle) ?? 0) + sets)
  for (const entry of workouts.flatMap((w) => w.exercises)) {
    const sets = workingSets(entry).length
    if (sets === 0) continue
    const { primary, secondary } = getExercise(entry.exerciseId)
    add(primary, sets)
    for (const muscle of secondary) add(muscle, sets / 2)
  }
  return totals
}

export const workoutsOfWeek = <T extends Workout>(workouts: T[], monday: Date) => {
  const key = weekKey(monday)
  return workouts.filter((w) => weekKey(w.startedAt) === key)
}

export interface Streak {
  /** Semanas seguidas con al menos un entreno. La actual suma, pero no rompe la racha hasta que acaba. */
  current: number
  best: number
  trainedThisWeek: boolean
}

export function streakOf(workouts: Workout[], now = Date.now()): Streak {
  const weeks = new Set(workouts.map((w) => weekKey(w.startedAt)))
  const trainedThisWeek = weeks.has(weekKey(now))

  let current = 0
  for (let week = addWeeks(now, trainedThisWeek ? 0 : -1); weeks.has(weekKey(week)); week = addWeeks(week, -1)) current++

  let best = 0
  for (const key of weeks) {
    const monday = new Date(`${key}T12:00`)
    if (weeks.has(weekKey(addWeeks(monday, -1)))) continue
    let length = 1
    while (weeks.has(weekKey(addWeeks(monday, length)))) length++
    best = Math.max(best, length)
  }
  return { current, best, trainedThisWeek }
}

/** Veces que se ha superado el peso máximo de un ejercicio en una sesión. */
export function countWeightRecords(workouts: Workout[]) {
  const best = new Map<string, number>()
  let count = 0
  for (const w of workouts.toReversed()) {
    const session = new Map<string, number>()
    for (const e of w.exercises)
      for (const s of workingSets(e)) session.set(e.exerciseId, Math.max(session.get(e.exerciseId) ?? 0, s.weight))
    for (const [id, weight] of session) {
      const previous = best.get(id)
      if (previous !== undefined && weight > previous + 0.01) count++
      best.set(id, Math.max(previous ?? 0, weight))
    }
  }
  return count
}
