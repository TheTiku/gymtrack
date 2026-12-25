import { ChevronRight, Utensils } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { totalOf, useFoodLog } from '@/features/diet/log'
import { whole } from '@/features/diet/MacroSummary'
import { useDiet } from '@/features/diet/store'
import { dayKey, useNow } from '@/lib/time'
import { Meter } from '@/ui/Meter'

/** Lo que se lleva comido hoy. Sin objetivo calculado no aparece: a Dietas ya se llega por el menú. */
export default function DietCard() {
  const { owner } = useAccount()
  const target = useDiet()?.targets
  const eaten = useFoodLog(owner, dayKey(useNow(60_000)))
  if (!target || !eaten) return null
  const { kcal } = totalOf(eaten)
  return (
    <Link to="/dietas" className="flex min-h-24 items-center gap-4 rounded-3xl bg-surface px-5 py-4">
      <Utensils size={28} className="shrink-0 text-accent-ink" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold">Dietas</span>
        <span className="mb-2 block text-pretty text-muted">
          Hoy llevas {whole(kcal)} de {whole(target.kcal)} calorías
        </span>
        <Meter label="Calorías de hoy" value={kcal} max={target.kcal} />
      </span>
      <ChevronRight size={22} className="shrink-0" aria-hidden />
    </Link>
  )
}
