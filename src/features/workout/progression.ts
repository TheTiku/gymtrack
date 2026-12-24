import type { Exercise, Muscle } from '@/features/exercises/catalog'
import type { Goal, Units } from '@/features/profile/profile'
import { fromKg, toKg } from '@/lib/units'
import type { WorkingSet, WorkoutSet } from './model'

/** Repeticiones a partir de las cuales las fórmulas de 1RM dejan de ser fiables. */
const MAX_REPS_FOR_1RM = 12

/** 1RM estimado con la fórmula de Epley. Null si no se puede estimar con sentido. */
export function estimate1RM(weight: number, reps: number): number | null {
  if (weight <= 0 || reps < 1 || reps > MAX_REPS_FOR_1RM) return null
  return reps === 1 ? weight : weight * (1 + reps / 30)
}

const REP_RANGE: Record<Goal, [low: number, high: number]> = {
  fuerza: [3, 6],
  hipertrofia: [8, 12],
  perdida_grasa: [10, 15],
}

export const DEFAULT_REST: Record<Goal, number> = { fuerza: 180, hipertrofia: 90, perdida_grasa: 60 }

const LOWER_BODY: Muscle[] = ['cuadriceps', 'isquios', 'gluteos', 'gemelos', 'aductores', 'lumbar']

/** Salto de peso habitual del material, en las unidades del usuario. */
function increment({ equipment, primary }: Exercise, units: Units) {
  if (equipment === 'mancuernas') return units === 'kg' ? 2 : 5
  if (LOWER_BODY.includes(primary)) return units === 'kg' ? 5 : 10
  return units === 'kg' ? 2.5 : 5
}

export interface Suggestion {
  /** En kg. */
  weight: number
  reps: number
  action: 'mas_peso' | 'mas_reps' | 'repetir'
}

/**
 * Doble progresión: con el mismo peso se suman repeticiones hasta completar el
 * rango del objetivo en todas las series; entonces sube el peso y se vuelve a empezar.
 */
export function suggestNext(
  last: WorkingSet[],
  exercise: Exercise,
  { goal, units }: { goal: Goal; units: Units },
  repRange: [low: number, high: number] = REP_RANGE[goal],
): Suggestion | null {
  if (last.length === 0) return null
  const weight = Math.max(...last.map((s) => s.weight))
  const top = last.filter((s) => s.weight === weight)
  const worst = Math.min(...top.map((s) => s.reps))

  if (weight > 0) {
    const [low, high] = repRange
    const current = fromKg(weight, units)
    const step = increment(exercise, units)
    // Con pesos pequeños el salto es enorme en proporción: se pide algo más de margen.
    const needed = step / current > 0.2 ? high + 3 : high
    if (worst >= needed) return { weight: toKg(current + step, units), reps: low, action: 'mas_peso' }
  }

  // Si la última vez fue al límite, toca consolidar antes de exigir más.
  const rpes = top.flatMap((s) => (s.rpe === null ? [] : [s.rpe]))
  const maxedOut = rpes.length > 0 && rpes.reduce((a, b) => a + b, 0) / rpes.length >= 9.5
  return maxedOut ? { weight, reps: worst, action: 'repetir' } : { weight, reps: worst + 1, action: 'mas_reps' }
}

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
    if (!suggestion?.weight) return { weight: null, reps: null }
    const step = units === 'kg' ? 2.5 : 5
    const half = Math.round(fromKg(suggestion.weight, units) / 2 / step) * step
    return { weight: toKg(half, units), reps: 10 }
  }
  // Lo que ya se ha hecho hoy pesa más que la sugerencia.
  const previous = sets.slice(0, index).findLast((s) => !s.warmup && s.reps !== null)
  return {
    weight: previous?.weight ?? suggestion?.weight ?? null,
    reps: (previous && previous.weight !== suggestion?.weight ? previous.reps : suggestion?.reps) ?? previous?.reps ?? fallbackReps,
  }
}
