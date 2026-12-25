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
export const workoutFromDay = (routineId: string, day: RoutineDay, startedAt: number, light?: boolean): Workout => ({
  name: day.name,
  startedAt,
  endedAt: null,
  routineId,
  dayId: day.id,
  ...(light && { light }),
  exercises: day.exercises.map((e) => ({
    ...newEntry(e.exerciseId, e.restSeconds, e.sets),
    linkedToNext: e.linkedToNext,
    repRange: e.repRange,
  })),
})

/** Cambia un ejercicio por otro. Si ya hay series hechas, se conservan y el nuevo va detrás con las que falten. */
export function replaceEntry(w: Workout, entryId: string, exerciseId: string): Workout {
  return {
    ...w,
    exercises: w.exercises.flatMap((e) => {
      if (e.id !== entryId) return [e]
      const done = e.sets.filter((s) => s.done)
      const left = e.sets.filter((s) => !s.done && !s.warmup).length
      const next: WorkoutExercise = {
        ...newEntry(exerciseId, e.restSeconds, Math.max(1, left)),
        linkedToNext: e.linkedToNext,
        ...(e.repRange && { repRange: e.repRange }),
      }
      return done.length ? [{ ...e, sets: done, linkedToNext: false }, next] : [next]
    }),
  }
}

/** Grupos que se mueven juntos: una superserie entera o un ejercicio suelto. */
function blocksOf(exercises: WorkoutExercise[]): WorkoutExercise[][] {
  const blocks: WorkoutExercise[][] = []
  exercises.forEach((e, i) => {
    if (exercises[i - 1]?.linkedToNext) blocks.at(-1)!.push(e)
    else blocks.push([e])
  })
  return blocks
}

/** Sube (-1) o baja (1) un ejercicio, con su superserie. Devuelve el mismo entreno si no puede moverse. */
export function moveEntry(w: Workout, entryId: string, step: -1 | 1): Workout {
  const blocks = blocksOf(w.exercises)
  const from = blocks.findIndex((b) => b.some((e) => e.id === entryId))
  const to = from + step
  if (from < 0 || to < 0 || to >= blocks.length) return w
  const moved = blocks.toSpliced(from, 1).toSpliced(to, 0, blocks[from]!)
  // El último de un bloque no debe engancharse al que ahora le sigue.
  return { ...w, exercises: moved.flatMap((b) => b.map((e, i) => (i === b.length - 1 && e.linkedToNext ? { ...e, linkedToNext: false } : e))) }
}

/** Entreno nuevo con los mismos ejercicios y número de series que uno ya hecho. */
export const repeatWorkout = (w: Workout, startedAt: number): Workout => ({
  name: w.name,
  startedAt,
  endedAt: null,
  ...(w.routineId && { routineId: w.routineId, dayId: w.dayId }),
  exercises: w.exercises.map((e) => ({
    ...newEntry(e.exerciseId, e.restSeconds, e.sets.filter((s) => !s.warmup).length || 1),
    linkedToNext: e.linkedToNext,
    ...(e.repRange && { repRange: e.repRange }),
  })),
})

/** Deja un entreno ya guardado sin series vacías ni ejercicios sin series. */
export const cleaned = (w: Workout): Workout => {
  const kept = w.exercises
    .filter((e) => !e.sets.some((s) => s.reps))
    .reduce((acc, e) => removeEntry(acc, e.id), w)
  return { ...kept, exercises: kept.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.reps) })) }
}
