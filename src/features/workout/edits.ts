import type { RoutineDay } from '@/features/routines/model'
import type { Workout, WorkoutExercise, WorkoutSet } from './model'

// Cambios sobre el entreno en curso. Funciones puras: devuelven un entreno nuevo.

export const newSet = (warmup = false): WorkoutSet => ({
  id: crypto.randomUUID(),
  warmup,
  weight: null,
  reps: null,
  rpe: null,
  done: false,
})

export const newEntry = (exerciseId: string, restSeconds: number, setCount: number): WorkoutExercise => ({
  id: crypto.randomUUID(),
  exerciseId,
  notes: '',
  restSeconds,
  linkedToNext: false,
  sets: Array.from({ length: setCount }, () => newSet()),
})

export const patchEntry = (w: Workout, entryId: string, patch: Partial<WorkoutExercise>): Workout => ({
  ...w,
  exercises: w.exercises.map((e) => (e.id === entryId ? { ...e, ...patch } : e)),
})

const editSets = (w: Workout, entryId: string, fn: (sets: WorkoutSet[]) => WorkoutSet[]): Workout => ({
  ...w,
  exercises: w.exercises.map((e) => (e.id === entryId ? { ...e, sets: fn(e.sets) } : e)),
})

export const patchSet = (w: Workout, entryId: string, setId: string, patch: Partial<WorkoutSet>) =>
  editSets(w, entryId, (sets) => sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)))

export const removeSet = (w: Workout, entryId: string, setId: string) =>
  editSets(w, entryId, (sets) => sets.filter((s) => s.id !== setId))

/** Los calentamientos se añaden tras los que ya haya, antes de las series efectivas. */
export const addSet = (w: Workout, entryId: string, warmup = false) =>
  editSets(w, entryId, (sets) => {
    const at = warmup ? sets.filter((s) => s.warmup).length : sets.length
    return sets.toSpliced(at, 0, newSet(warmup))
  })

export function removeEntry(w: Workout, entryId: string): Workout {
  const index = w.exercises.findIndex((e) => e.id === entryId)
  const removed = w.exercises[index]
  if (!removed) return w
  return {
    ...w,
    exercises: w.exercises
      // Si era el último de la superserie, el anterior no debe engancharse a otro.
      .map((e, i) => (i === index - 1 && !removed.linkedToNext ? { ...e, linkedToNext: false } : e))
      .filter((e) => e.id !== entryId),
  }
}

/** Lo que se guarda al terminar: solo series hechas y ejercicios con alguna. */
export function finished(w: Workout, endedAt: number): Workout {
  const empty = w.exercises.filter((e) => !e.sets.some((s) => s.done))
  const kept = empty.reduce((acc, e) => removeEntry(acc, e.id), w)
  return {
    ...kept,
    endedAt,
    exercises: kept.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) })),
  }
}

/** Letra de la superserie de cada ejercicio (A, B...) o null si va suelto. */
export function supersetLabels(exercises: { linkedToNext: boolean }[]): (string | null)[] {
  let group = -1
  return exercises.map((e, i) => {
    const follows = exercises[i - 1]?.linkedToNext ?? false
    const leads = e.linkedToNext && i < exercises.length - 1
    if (leads && !follows) group++
    return leads || follows ? String.fromCharCode(65 + group) : null
  })
}

/** Entreno nuevo a partir de un día de rutina. */
export const workoutFromDay = (routineId: string, day: RoutineDay, startedAt: number): Workout => ({
  name: day.name,
  startedAt,
  endedAt: null,
  routineId,
  dayId: day.id,
  exercises: day.exercises.map((e) => ({
    ...newEntry(e.exerciseId, e.restSeconds, e.sets),
    linkedToNext: e.linkedToNext,
    repRange: e.repRange,
  })),
})
