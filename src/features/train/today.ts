import { getExercise, type Equipment, type Muscle } from '@/features/exercises/catalog'
import type { Goal } from '@/features/profile/profile'
import { candidatesFor, prescribe, type Level, type Slot } from '@/features/routines/generator'
import type { RoutineExercise } from '@/features/routines/model'
import { TIRED } from './recovery'

export interface TodayOptions {
  minutes: number
  goal: Goal
  level: Level
  equipment: Equipment[]
  fatigue: Partial<Record<Muscle, number>>
  /** Cada propuesta nueva suma uno: cambia los ejercicios. */
  turn?: number
}

/** De más a menos importante, alternando partes del cuerpo. */
const ORDER: Slot[] = [
  'rodilla', 'press', 'remo', 'cadera', 'pressVertical', 'tironVertical', 'gluteo', 'abdomen', 'lateral',
  'biceps', 'triceps', 'isquios', 'gemelo', 'zancada', 'pressInclinado', 'posterior', 'abdomenAlterno',
]
const SECONDS_PER_SET = 40
/** Preparar el material y calentar. */
const SETUP_SECONDS = 60
export const secondsOf = (e: RoutineExercise) => SETUP_SECONDS + e.sets * (SECONDS_PER_SET + e.restSeconds)

/** Entreno suelto que cabe en el tiempo que hay, con los músculos que más han descansado. */
export function workoutForToday({ minutes, fatigue, turn = 0, ...options }: TodayOptions): RoutineExercise[] {
  const chosen: RoutineExercise[] = []
  let left = minutes * 60
  const proposals = ORDER.map((slot) => {
    const ids = candidatesFor(slot, options)
    return { slot, id: ids.length ? ids[turn % Math.min(ids.length, 3)]! : null }
  })
  const rested = proposals.flatMap(({ slot, id }) => {
    const tired = id ? (fatigue[getExercise(id).primary] ?? 0) : 1
    return id && tired <= TIRED ? [{ slot, id, tired }] : []
  })
  // Primero lo descansado del todo; a igualdad, por importancia.
  rested.sort((a, b) => Math.ceil(a.tired * 2) - Math.ceil(b.tired * 2))
  for (const { slot, id } of rested) {
    if (chosen.some((e) => e.exerciseId === id)) continue
    const full = prescribe(id, slot, options)
    // Con prisa, mejor más ejercicios que descansos largos.
    const next = minutes <= 30 ? { ...full, sets: Math.min(3, full.sets), restSeconds: Math.min(minutes <= 20 ? 60 : 75, full.restSeconds) } : full
    const time = secondsOf(next)
    if (time > left) continue
    chosen.push(next)
    left -= time
  }
  return chosen
}
