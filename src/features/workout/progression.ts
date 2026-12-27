import { measureOf, type Exercise, type Measure, type Muscle } from '@/features/exercises/catalog'
import type { Goal, Units } from '@/features/profile/profile'
import { fromKg, toKg } from '@/lib/units'
import type { WorkingSet, WorkoutSet } from './model'
import { defaultBar } from './plates'

/** Repeticiones a partir de las cuales las fórmulas de 1RM dejan de ser fiables. */
const MAX_REPS_FOR_1RM = 12

/** 1RM estimado con la fórmula de Epley. Null si no se puede estimar con sentido. */
export function estimate1RM(weight: number, reps: number): number | null {
  if (weight <= 0 || reps < 1 || reps > MAX_REPS_FOR_1RM) return null
  return reps === 1 ? weight : weight * (1 + reps / 30)
}

export const REP_RANGE: Record<Goal, [low: number, high: number]> = {
  fuerza: [3, 6],
  hipertrofia: [8, 12],
  perdida_grasa: [10, 15],
}

/** En los que se cuentan por tiempo, segundos o minutos. */
export function defaultRange(exerciseId: string, goal: Goal): [low: number, high: number] {
  const measure = measureOf(exerciseId)
  return measure === 'segundos' ? [20, 40] : measure === 'minutos' ? [10, 20] : [...REP_RANGE[goal]]
}
/** Del cardio se hace una sola tanda. */
export const defaultSets = (exerciseId: string) => (measureOf(exerciseId) === 'minutos' ? 1 : 3)

export const DEFAULT_REST: Record<Goal, number> = { fuerza: 180, hipertrofia: 90, perdida_grasa: 60 }

const LOWER_BODY: Muscle[] = ['cuadriceps', 'isquios', 'gluteos', 'gemelos', 'aductores', 'lumbar']

/** Salto de peso habitual del material, en las unidades del usuario. */
function increment({ equipment, primary }: Exercise, units: Units) {
  if (equipment === 'kettlebell') return units === 'kg' ? 4 : 10
  if (equipment === 'mancuernas') return units === 'kg' ? 2 : 5
  if (LOWER_BODY.includes(primary)) return units === 'kg' ? 5 : 10
  return units === 'kg' ? 2.5 : 5
}

export interface Suggestion {
  /** En kg. */
  weight: number
  reps: number
  action: 'mas_peso' | 'mas_reps' | 'repetir' | 'suave' | 'vuelta' | 'dominado' | 'sobrado'
}

/** Sin peso no se puede sumar siempre: a partir de aquí, seguir contando cansa más que mejora. */
const ENOUGH: Record<Measure, number> = { reps: 25, segundos: 90, minutos: 60 }

/**
 * Doble progresión: con el mismo peso se suman repeticiones hasta completar el
 * rango del objetivo en todas las series; entonces sube el peso y se vuelve a empezar.
 */
export function suggestNext(
  last: WorkingSet[],
  exercise: Exercise,
  { goal, units }: { goal: Goal; units: Units },
  repRange: [low: number, high: number] = defaultRange(exercise.id, goal),
  /** La última vez dijo que le había sobrado: no espera a completar el rango. */
  easy = false,
): Suggestion | null {
  if (last.length === 0) return null
  const weight = Math.max(...last.map((s) => s.weight))
  const top = last.filter((s) => s.weight === weight)
  const worst = Math.min(...top.map((s) => s.reps))

  if (weight > 0) {
    if (easy) return harder(weight, worst, exercise, units, repRange)
    const [low, high] = repRange
    const current = fromKg(weight, units)
    const step = increment(exercise, units)
    // Con pesos pequeños el salto es enorme en proporción: se pide algo más de margen.
    const needed = step / current > 0.2 ? high + 3 : high
    if (worst >= needed) return { weight: toKg(current + step, units), reps: low, action: 'mas_peso' }
  }

  const measure = measureOf(exercise.id)
  if (weight === 0 && worst >= Math.max(ENOUGH[measure], repRange[1])) return { weight, reps: worst, action: measure === 'minutos' ? 'repetir' : 'dominado' }

  if (easy) return { weight, reps: worst + (measure === 'segundos' ? 15 : EASY_REPS), action: 'sobrado' }

  // Si la última vez fue al límite, toca consolidar antes de exigir más.
  const rpes = top.flatMap((s) => (s.rpe === null ? [] : [s.rpe]))
  const maxedOut = rpes.length > 0 && rpes.reduce((a, b) => a + b, 0) / rpes.length >= 9.5
  return maxedOut ? { weight, reps: worst, action: 'repetir' } : { weight, reps: worst + (measure === 'segundos' ? 5 : 1), action: 'mas_reps' }
}

const EASY_REPS = 3

/** Sube ya el peso: dos saltos si son pequeños para lo que mueve y, si uno solo ya sería muchísimo, repeticiones. */
function harder(weight: number, reps: number, exercise: Exercise, units: Units, [low, high]: [low: number, high: number]): Suggestion {
  const current = fromKg(weight, units)
  const step = increment(exercise, units)
  if (step / current > 0.5 && reps < high + 3) return { weight, reps: reps + EASY_REPS, action: 'sobrado' }
  return { weight: toKg(current + (step / current <= 0.05 ? 2 * step : step), units), reps: low, action: 'sobrado' }
}

/** Para la semana suave: un 15 % menos de peso o, sin peso, menos repeticiones. */
export function suggestLight(last: WorkingSet[], exercise: Exercise, units: Units, repRange?: [low: number, high: number], share = 0.85): Suggestion | null {
  if (last.length === 0) return null
  const weight = Math.max(...last.map((s) => s.weight))
  const reps = Math.min(...last.filter((s) => s.weight === weight).map((s) => s.reps))
  if (weight === 0) return { weight, reps: Math.max(1, Math.round(reps * 0.7)), action: 'suave' }
  const step = increment(exercise, units)
  const lighter = Math.floor((fromKg(weight, units) * share) / step) * step
  // Con barra no se puede poner menos que ella sola.
  const least = exercise.equipment === 'barra' ? Math.min(fromKg(weight, units), defaultBar(exercise.id, units)) : 0
  return { weight: toKg(Math.max(lighter, least), units) || weight, reps: Math.min(reps, repRange?.[0] ?? reps), action: 'suave' }
}

/** Cuánto del peso de antes se propone al volver, según los días sin entrenar. */
const COMEBACK: [days: number, share: number][] = [
  [56, 0.7],
  [21, 0.85],
]

/** Tras semanas sin entrenar, menos peso y las repeticiones más bajas; null si no ha habido parón. */
export function suggestComeback(last: WorkingSet[], daysOff: number, exercise: Exercise, units: Units, repRange?: [low: number, high: number]): Suggestion | null {
  const share = COMEBACK.find(([days]) => daysOff >= days)?.[1]
  const light = share && suggestLight(last, exercise, units, repRange, share)
  return light ? { ...light, action: 'vuelta' } : null
}

/** Calentamientos: cada uno más pesado y con menos repeticiones que el anterior. */
const WARMUP: [share: number, reps: number][] = [
  [0.5, 10],
  [0.7, 5],
  [0.85, 3],
]

/** Valores que se proponen en una serie vacía; se aceptan al marcarla como hecha. */
export function proposedValues(
  sets: WorkoutSet[],
  index: number,
  suggestion: Suggestion | null,
  units: Units,
  /** Mínimo que pide la rutina, para cuando aún no hay historial. */
  fallbackReps: number | null = null,
): { weight: number | null; reps: number | null } {
  if (sets[index]?.warmup) {
    const goal = sets.find((s) => !s.warmup)?.weight ?? suggestion?.weight
    if (!goal) return { weight: null, reps: null }
    const [share, reps] = WARMUP[Math.min(sets.slice(0, index).filter((s) => s.warmup).length, WARMUP.length - 1)]!
    const step = units === 'kg' ? 2.5 : 5
    return { weight: toKg(Math.round((fromKg(goal, units) * share) / step) * step, units), reps }
  }
  // Lo que ya se ha hecho hoy pesa más que la sugerencia.
  const previous = sets.slice(0, index).findLast((s) => !s.warmup && s.reps !== null)
  return {
    weight: previous?.weight ?? suggestion?.weight ?? null,
    reps: (previous && previous.weight !== suggestion?.weight ? previous.reps : suggestion?.reps) ?? previous?.reps ?? fallbackReps,
  }
}
