import type { Units } from '@/features/profile/profile'
import { MEASURE, measureOf } from '@/features/exercises/catalog'
import { formatWeight } from '@/lib/units'
import type { WorkingSet } from './model'

/** Para `exerciseId` contado por tiempo, "3 series de 30 segundos". "4 series de 9 con 57 kg"; si cambian, "57 kg × 9, 8 y 60 kg × 6". */
export function describeSets(sets: WorkingSet[], units: Units, exerciseId = ''): string {
  const measure = measureOf(exerciseId)
  const { word } = MEASURE[measure]
  const first = sets[0]
  if (!first) return ''
  const equal = sets.every((s) => s.weight === first.weight && s.reps === first.reps)
  if (equal) {
    const series = `${sets.length} ${sets.length === 1 ? 'serie' : 'series'} de ${first.reps}${measure === 'reps' ? '' : ` ${word}`}`
    return first.weight > 0 ? `${series} con ${formatWeight(first.weight, units)}` : series
  }
  // Series seguidas con el mismo peso se juntan: el peso se dice una vez.
  const groups: { weight: number; reps: number[] }[] = []
  for (const { weight, reps } of sets) {
    const last = groups.at(-1)
    if (last?.weight === weight) last.reps.push(reps)
    else groups.push({ weight, reps: [reps] })
  }
  return groups
    .map(({ weight, reps }) => (weight > 0 ? `${formatWeight(weight, units)} × ${reps.join(', ')}` : `${reps.join(', ')} ${word}`))
    .join(' y ')
}

export const SetSummary = ({ sets, units, id }: { sets: WorkingSet[]; units: Units; id: string }) => (
  <span className="font-medium">{describeSets(sets, units, id)}</span>
)
