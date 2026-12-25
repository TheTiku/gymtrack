import { useLiveQuery } from 'dexie-react-hooks'
import { db, deleteRecord, updateRecord } from '@/db/local'
import { MEASURE, measureOf } from '@/features/exercises/catalog'
import type { Workout } from '@/features/workout/model'
import { programStatus, type Program } from './program'

export interface RoutineExercise {
  id: string
  exerciseId: string
  sets: number
  repRange: [low: number, high: number]
  restSeconds: number
  linkedToNext: boolean
}

export interface RoutineDay {
  id: string
  name: string
  exercises: RoutineExercise[]
}

export interface Routine {
  name: string
  createdAt: number
  days: RoutineDay[]
  program?: Program
}

export type SavedRoutine = Routine & { id: string }

export const newDay = (name: string, exercises: RoutineExercise[] = []): RoutineDay => ({
  id: crypto.randomUUID(),
  name,
  exercises,
})

export const newRoutineExercise = (
  exerciseId: string,
  sets: number,
  repRange: [number, number],
  restSeconds: number,
): RoutineExercise => ({ id: crypto.randomUUID(), exerciseId, sets, repRange, restSeconds, linkedToNext: false })

export const formatReps = ([low, high]: [number, number]) => (low === high ? `${low}` : `${low} a ${high}`)

/** "3 series de 6 a 10". Que son repeticiones se sobrentiende; los segundos y los minutos, no. */
export function formatSets({ exerciseId, sets, repRange }: Pick<RoutineExercise, 'exerciseId' | 'sets' | 'repRange'>) {
  const measure = measureOf(exerciseId)
  const text = `${sets} ${sets === 1 ? 'serie' : 'series'} de ${formatReps(repRange)}`
  return measure === 'reps' ? text : `${text} ${MEASURE[measure].word}`
}

/**
 * Cambia un ejercicio de sitio cuidando las superseries: dentro de la suya la conserva,
 * al salir la abandona y, si cae en medio de otra, se une a ella.
 */
export function moveExercise(list: RoutineExercise[], from: number, to: number): RoutineExercise[] {
  const moved = list[from]
  if (!moved || from === to) return list
  const order = list.toSpliced(from, 1).toSpliced(to, 0, moved)

  const [first, last] = [Math.min(from, to), Math.max(from, to)]
  if (list.slice(first, last).every((e) => e.linkedToNext))
    return order.map((e, i) => ({ ...e, linkedToNext: list[i]!.linkedToNext }))

  const before = list[from - 1]
  const result = order.map((e) =>
    e.id === before?.id && !moved.linkedToNext ? { ...e, linkedToNext: false } : e,
  )
  const joins = to < list.length - 1 && (result[to - 1]?.linkedToNext ?? false)
  return result.map((e, i) => (e.id === moved.id ? { ...e, linkedToNext: joins } : i === list.length - 1 ? { ...e, linkedToNext: false } : e))
}

/** Copia con identificadores nuevos, para no confundir días ni entrenos con los del original. */
export const copyRoutine = (routine: Routine, name = routine.name): Routine => ({
  name,
  createdAt: Date.now(),
  days: routine.days.map((day) => newDay(day.name, day.exercises.map((e) => ({ ...e, id: crypto.randomUUID() })))),
})

/** Rutina de un día con los ejercicios de un entreno ya hecho. */
export const routineFromWorkout = (workout: Workout, repRange: [number, number]): Routine => ({
  name: workout.name,
  createdAt: Date.now(),
  days: [
    newDay(
      workout.name,
      workout.exercises.map((e, i) => ({
        ...newRoutineExercise(e.exerciseId, Math.min(10, e.sets.filter((s) => !s.warmup).length || 1), e.repRange ?? repRange, e.restSeconds),
        linkedToNext: e.linkedToNext && i < workout.exercises.length - 1,
      })),
    ),
  ],
})

/** Rutinas del usuario, de la más nueva a la más antigua; undefined mientras se leen. */
export function useRoutines(owner: string): SavedRoutine[] | undefined {
  return useLiveQuery(async () => {
    const records = await db.records('routines').where('owner').equals(owner).toArray()
    return records
      .filter((r) => !r.deleted)
      .map((r) => ({ ...(r.data as Routine), id: r.id }))
      .sort((a, b) => b.createdAt - a.createdAt)
  }, [owner])
}

export async function createRoutine(owner: string, routine: Routine): Promise<string> {
  const id = crypto.randomUUID()
  await saveRoutine(owner, id, routine)
  return id
}

export const saveRoutine = (owner: string, id: string, { name, createdAt, days, program }: Routine) =>
  updateRecord<Routine>('routines', owner, id, () => ({ name, createdAt, days, ...(program && { program }) }))

/** Empieza un programa con una rutina, o lo deja si no se pasa ninguno. Solo se sigue uno a la vez. */
export async function setProgram(owner: string, routines: SavedRoutine[], id: string, program?: Program) {
  for (const { id: other, ...routine } of routines)
    if (other === id || (program && routine.program)) await saveRoutine(owner, other, { ...routine, program: other === id ? program : undefined })
}

export const deleteRoutine = (owner: string, id: string) => deleteRecord('routines', owner, id)

/**
 * Día que toca: el siguiente al último entrenado de la rutina con programa o, si no hay, de la última usada.
 * Si aún no se ha usado ninguna, el primero de la rutina más reciente.
 * `workouts` va del más reciente al más antiguo.
 */
export function nextRoutineDay(
  routines: SavedRoutine[],
  workouts: Workout[],
): { routine: SavedRoutine; day: RoutineDay } | null {
  const usable = routines
    .map((r) => ({ ...r, days: r.days.filter((d) => d.exercises.length > 0) }))
    .filter((r) => r.days.length > 0)
  const followed = usable.find((r) => r.program && !programStatus(r.program, r.id, workouts).finished)
  const last = workouts.find((w) => (followed ? w.routineId === followed.id : usable.some((r) => r.id === w.routineId)))
  const routine = followed ?? usable.find((r) => r.id === last?.routineId) ?? usable[0]
  if (!routine) return null
  // Si el día se borró de la rutina, findIndex da -1 y se empieza por el primero.
  const index = last ? routine.days.findIndex((d) => d.id === last.dayId) : -1
  return { routine, day: routine.days[(index + 1) % routine.days.length]! }
}
