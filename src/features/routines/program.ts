import { getExercise, isUnloaded, measureOf } from '@/features/exercises/catalog'
import type { Workout } from '@/features/workout/model'
import type { Routine, RoutineDay, RoutineExercise } from './model'

/** Programa que se sigue con una rutina. Lo demás se calcula con los entrenos hechos. */
export interface Program {
  startedAt: number
  /** Entrenos que forman una semana. */
  perWeek: number
}

export interface ProgramWeek {
  name: string
  text: string
  /** Una serie menos en todo, una más en los primeros ejercicios o la mitad. */
  sets?: 'menos' | 'mas' | 'mitad'
  /** Menos repeticiones en los primeros ejercicios, para mover más peso. */
  heavy?: true
  light?: true
}

export const WEEKS: ProgramWeek[] = [
  { name: 'Empezar con calma', text: 'Una serie menos en cada ejercicio, para coger el ritmo.', sets: 'menos' },
  { name: 'Tu rutina normal', text: 'Las series de siempre. Fíjate en hacer bien cada movimiento.' },
  { name: 'Un poco más', text: 'Las mismas series. Intenta alguna repetición más que la última vez.' },
  { name: 'Semana fuerte', text: 'Una serie más en los primeros ejercicios.', sets: 'mas' },
  { name: 'Semana suave', text: 'La mitad de series y menos peso, para llegar con fuerzas a lo que queda.', sets: 'mitad', light: true },
  { name: 'Más peso', text: 'Algo más de peso y menos repeticiones en los primeros ejercicios.', heavy: true },
  { name: 'Más peso todavía', text: 'Sigue subiendo en los primeros ejercicios.', heavy: true },
  { name: 'La más fuerte', text: 'Más peso y una serie más en los primeros ejercicios. Es la última.', sets: 'mas', heavy: true },
]

export interface ProgramStatus {
  /** Semana en la que se está, desde 1. Al terminar, se queda en la última. */
  week: number
  /** Entrenos hechos de esa semana. */
  done: number
  perWeek: number
  finished: boolean
}

/** Avanza con los entrenos hechos, no con el calendario: si se falta unos días, el programa espera. */
export function programStatus({ startedAt, perWeek }: Program, routineId: string, workouts: Workout[]): ProgramStatus {
  const total = workouts.filter((w) => w.routineId === routineId && w.startedAt >= startedAt).length
  const finished = total >= perWeek * WEEKS.length
  return finished
    ? { week: WEEKS.length, done: perWeek, perWeek, finished }
    : { week: Math.floor(total / perWeek) + 1, done: total % perWeek, perWeek, finished }
}

/** Semana en curso de una rutina, o undefined si no sigue ningún programa o ya lo ha acabado. */
export function currentWeek(routine: Routine & { id: string }, workouts: Workout[]): ProgramWeek | undefined {
  if (!routine.program) return undefined
  const status = programStatus(routine.program, routine.id, workouts)
  return status.finished ? undefined : WEEKS[status.week - 1]
}

const MAIN = 2

/** El día tal como toca hacerlo esa semana. La rutina guardada no cambia. */
export function dayInWeek(day: RoutineDay, week: ProgramWeek | undefined): RoutineDay {
  if (!week) return day
  let main = true
  return {
    ...day,
    exercises: day.exercises.map((e, i) => {
      // Una superserie entra entera, para que todos sus ejercicios lleven las mismas series.
      main = i < MAIN || (main && day.exercises[i - 1]!.linkedToNext)
      return { ...e, sets: setsIn(e, week, main), repRange: week.heavy && main ? heavier(e) : e.repRange }
    }),
  }
}

function setsIn({ sets, exerciseId }: RoutineExercise, week: ProgramWeek, main: boolean) {
  if (measureOf(exerciseId) === 'minutos') return sets
  if (week.sets === 'menos') return sets > 2 ? sets - 1 : sets
  if (week.sets === 'mitad') return Math.ceil(sets / 2)
  return week.sets === 'mas' && main ? Math.max(sets, Math.min(6, sets + 1)) : sets
}

/** De 8-12 a 6-8: quien ya hacía 8 sube el peso ese mismo día. Con pocas repeticiones no se toca. */
function heavier({ exerciseId, repRange }: RoutineExercise): [number, number] {
  const [low] = repRange
  if (low < 6 || measureOf(exerciseId) !== 'reps' || isUnloaded(getExercise(exerciseId))) return repRange
  return [Math.max(5, low - 2), low]
}
