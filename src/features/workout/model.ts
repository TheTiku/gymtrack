import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/local'

export interface WorkoutSet {
  id: string
  warmup: boolean
  /** Siempre en kg. En ejercicios de peso corporal, el lastre. */
  weight: number | null
  reps: number | null
  rpe: number | null
  done: boolean
}

export interface WorkoutExercise {
  id: string
  exerciseId: string
  notes: string
  restSeconds: number
  /** Forma superserie con el siguiente ejercicio. */
  linkedToNext: boolean
  /** Repeticiones que pide la rutina; sin rutina, las decide el objetivo del perfil. */
  repRange?: [low: number, high: number]
  /** Ha dicho que le ha sobrado: la próxima vez se le propone más. */
  easy?: boolean
  sets: WorkoutSet[]
}

export interface Workout {
  name: string
  startedAt: number
  endedAt: number | null
  exercises: WorkoutExercise[]
  /** Rutina y día de los que salió, para saber cuál toca después. */
  routineId?: string
  dayId?: string
  /** Circuito por tiempo: no lleva series apuntadas. */
  circuitId?: string
  /** De la semana suave de un programa: no sirve para decidir el peso siguiente ni para comparar. */
  light?: boolean
}

export type SavedWorkout = Workout & { id: string }

/** Serie terminada que cuenta para estadísticas (sin calentamientos). */
export interface WorkingSet {
  id: string
  weight: number
  reps: number
  rpe: number | null
}

export const workingSets = (entry: WorkoutExercise): WorkingSet[] =>
  entry.sets.flatMap((s) =>
    s.done && !s.warmup && s.reps ? [{ id: s.id, weight: s.weight ?? 0, reps: s.reps, rpe: s.rpe }] : [],
  )

export const volumeOf = (sets: WorkingSet[]) => sets.reduce((sum, s) => sum + s.weight * s.reps, 0)

export function workoutTotals(workout: Workout) {
  const sets = workout.exercises.flatMap(workingSets)
  return { sets: sets.length, volume: volumeOf(sets), ms: (workout.endedAt ?? Date.now()) - workout.startedAt }
}

/** Series de un ejercicio en cada sesión que lo incluye, en el mismo orden que los entrenos. */
export const sessionsOf = (exerciseId: string, workouts: Workout[]): WorkingSet[][] =>
  workouts
    .map((w) => w.exercises.filter((e) => e.exerciseId === exerciseId).flatMap(workingSets))
    .filter((sets) => sets.length > 0)

/** Lo hecho la última vez con un ejercicio, sin contar las semanas suaves si hay otra cosa. */
export const lastSession = (exerciseId: string, workouts: Workout[]): WorkingSet[] | undefined =>
  sessionsOf(exerciseId, workouts.filter((w) => !w.light))[0] ?? sessionsOf(exerciseId, workouts)[0]

const DAY = 86_400_000

/**
 * Días del parón más largo desde la última vez que se hizo un ejercicio hasta `now`.
 * Mira también entre entrenos: al volver, los ejercicios del segundo día tampoco se han hecho en semanas.
 * Los circuitos no cuentan, porque no mantienen la fuerza. `workouts` va del más reciente al más antiguo.
 */
export function daysOff(exerciseId: string, workouts: Workout[], now: number): number {
  let longest = 0
  let next = now
  for (const w of workouts) {
    if (w.circuitId) continue
    longest = Math.max(longest, next - w.startedAt)
    next = w.startedAt
    if (sessionsOf(exerciseId, [w]).length > 0) return Math.floor(longest / DAY)
  }
  return 0
}

/** Si la última vez dijo que ese ejercicio le había sobrado. */
export const wasEasy = (exerciseId: string, workouts: Workout[]): boolean =>
  workouts.find((w) => !w.light && sessionsOf(exerciseId, [w]).length > 0)?.exercises.some((e) => e.exerciseId === exerciseId && e.easy) ?? false

/** Último entreno comparable: el mismo día de rutina o, si no, los mismos ejercicios. Del más reciente al más antiguo. */
export function previousLike<T extends Workout>(workout: Workout, workouts: T[]): T | undefined {
  const key = (w: Workout) => [...new Set(w.exercises.map((e) => e.exerciseId))].sort().join()
  if (workout.light) return undefined
  return workouts.find(
    (w) => !w.light && w.startedAt < workout.startedAt && ((workout.dayId && w.dayId === workout.dayId) || key(w) === key(workout)),
  )
}

/** Veces que se ha hecho cada ejercicio, del más repetido al menos. */
export function mostUsed(workouts: Workout[]): string[] {
  const times = new Map<string, number>()
  for (const id of workouts.flatMap((w) => [...new Set(w.exercises.map((e) => e.exerciseId))])) times.set(id, (times.get(id) ?? 0) + 1)
  return [...times].sort((a, b) => b[1] - a[1]).map(([id]) => id)
}

/** Última nota escrita en un ejercicio (altura del asiento, agarre...). Los entrenos van del más reciente al más antiguo. */
export function lastNote(exerciseId: string, workouts: Workout[]): { text: string; at: number } | null {
  for (const { exercises, startedAt } of workouts) {
    const text = exercises.find((e) => e.exerciseId === exerciseId && e.notes.trim())?.notes.trim()
    if (text) return { text, at: startedAt }
  }
  return null
}

/** Entrenos terminados, del más reciente al más antiguo; undefined mientras se leen. */
export function useWorkouts(owner: string): SavedWorkout[] | undefined {
  return useLiveQuery(async () => {
    const records = await db.records('workouts').where('owner').equals(owner).toArray()
    return records
      .filter((r) => !r.deleted)
      .map((r) => ({ ...(r.data as Workout), id: r.id }))
      .sort((a, b) => b.startedAt - a.startedAt)
  }, [owner])
}
