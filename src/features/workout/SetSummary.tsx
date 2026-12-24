import type { Units } from '@/features/profile/profile'
import { formatNumber, fromKg } from '@/lib/units'
import type { WorkingSet } from './model'

/** "60 × 10, 60 × 8 kg"; sin peso, "12, 10 reps". */
export function SetSummary({ sets, units }: { sets: WorkingSet[]; units: Units }) {
  const weighted = sets.some((s) => s.weight > 0)
  return (
    <span className="font-mono text-sm font-medium">
      {sets.map((s) => (weighted ? `${formatNumber(fromKg(s.weight, units))} × ${s.reps}` : s.reps)).join(', ')}{' '}
      {weighted ? units : 'reps'}
    </span>
  )
}
