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
