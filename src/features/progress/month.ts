import { getExercise, isUnloaded, MEASURE, measureOf } from '@/features/exercises/catalog'
import type { Units } from '@/features/profile/profile'
import { workingSets, workoutTotals, type Workout, type WorkoutExercise } from '@/features/workout/model'
import { dayKey } from '@/lib/time'
import { formatNumber, formatWeight, fromKg } from '@/lib/units'

/** Mejor serie: la de más peso y, con el mismo peso, la de más repeticiones. */
interface Mark {
  weight: number
  reps: number
}

export interface Improvement {
  exerciseId: string
  from: Mark
  to: Mark
}

export interface MonthSummary {
  workouts: number
  ms: number
  volume: number
  /** De la mejora más grande a la más pequeña. */
  improvements: Improvement[]
  /** Si algún ejercicio ya se había hecho antes y hay con qué comparar. */
  comparable: boolean
  /** Entrenos de más respecto al mes anterior; null si no hubo ninguno o si no se supera. */
  moreThanBefore: number | null
}

/** Clave YYYY-MM del mes de una fecha. */
export const monthKey = (at: number | Date) => dayKey(at).slice(0, 7)

export function previousMonth(key: string) {
  const [year, month] = key.split('-').map(Number) as [number, number]
  return monthKey(new Date(year, month - 2, 1))
}

/** "diciembre", o "diciembre de 2025" si no es de este año. */
export function monthName(key: string, now = Date.now()) {
  const name = new Date(`${key}-01T12:00`).toLocaleDateString('es-ES', { month: 'long' })
  return key.slice(0, 4) === dayKey(now).slice(0, 4) ? name : `${name} de ${key.slice(0, 4)}`
}

const beats = (a: Mark, b: Mark) => a.weight > b.weight + 0.01 || (Math.abs(a.weight - b.weight) <= 0.01 && a.reps > b.reps)
const better = (a: Mark | undefined, b: Mark) => (a && !beats(b, a) ? a : b)

function markOf(entries: WorkoutExercise[], exerciseId: string): Mark | undefined {
  const needsWeight = !isUnloaded(getExercise(exerciseId))
  return entries
    .filter((e) => e.exerciseId === exerciseId)
    .flatMap(workingSets)
    // Sin apuntar el peso no se puede comparar.
    .filter((s) => s.weight > 0 || !needsWeight)
    .reduce<Mark | undefined>((best, { weight, reps }) => better(best, { weight, reps }), undefined)
}

/** Para ordenar mejoras distintas: peso y repeticiones juntos, contando el cuerpo si no hay carga. */
const strength = ({ weight, reps }: Mark, unloaded: boolean) => (weight + (unloaded ? 70 : 0)) * (30 + reps)

/** Resumen de un mes. Los entrenos llegan del más reciente al más antiguo. */
export function monthSummary(workouts: Workout[], month: string): MonthSummary | null {
  const ofMonth = (key: string) => workouts.filter((w) => monthKey(w.startedAt) === key)
  const current = ofMonth(month)
  if (current.length === 0) return null

  // Se compara con lo mejor de antes del mes. Si el ejercicio es nuevo, con su primer día.
  const before = new Map<string, Mark>()
  const during = new Map<string, Mark>()
  for (const w of workouts.toReversed()) {
    const key = monthKey(w.startedAt)
    if (key > month || w.light) continue
    for (const id of new Set(w.exercises.map((e) => e.exerciseId))) {
      const mark = markOf(w.exercises, id)
      if (!mark) continue
      const book = key < month || !before.has(id) ? before : during
      book.set(id, better(book.get(id), mark))
    }
  }
  const gain = ({ exerciseId, from, to }: Improvement) => {
    const unloaded = isUnloaded(getExercise(exerciseId))
    return strength(to, unloaded) / strength(from, unloaded)
  }
  const improvements = [...during]
    .map(([exerciseId, to]) => ({ exerciseId, from: before.get(exerciseId)!, to }))
    .filter(({ from, to }) => beats(to, from))
    .sort((a, b) => gain(b) - gain(a))

  const totals = current.map(workoutTotals)
  const last = ofMonth(previousMonth(month)).length
  return {
    workouts: current.length,
    ms: totals.reduce((sum, t) => sum + t.ms, 0),
    volume: totals.reduce((sum, t) => sum + t.volume, 0),
    improvements,
    comparable: during.size > 0,
    moreThanBefore: last > 0 && current.length > last ? current.length - last : null,
  }
}

/** "De 50 a 55 kg", "De 8 a 10 repeticiones con 55 kg"… */
export function improvementText({ exerciseId, from, to }: Improvement, units: Units) {
  if (to.weight > from.weight + 0.01)
    return from.weight > 0 ? `De ${formatNumber(fromKg(from.weight, units))} a ${formatWeight(to.weight, units)}` : `Ahora con ${formatWeight(to.weight, units)} extra`
  const reps = `De ${from.reps} a ${to.reps} ${MEASURE[measureOf(exerciseId)].word}`
  return to.weight > 0 ? `${reps} con ${formatWeight(to.weight, units)}` : reps
}
