import { ChevronRight, UtensilsCrossed } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { totalOf, useFoodLog } from '@/features/diet/log'
import { whole } from '@/features/diet/MacroSummary'
import { useDiet } from '@/features/diet/store'
import { dayKey, useNow } from '@/lib/time'
import { Meter } from '@/ui/Meter'

/** Acceso a Dietas. Con objetivo calculado, enseña lo que se lleva comido hoy. */
export default function DietCard() {
  const { owner } = useAccount()
  const target = useDiet()?.targets
  const eaten = useFoodLog(owner, dayKey(useNow(60_000)))
  if (!target || !eaten) return <DietLink text="Calorías, macros y planes de comida" />
  const total = totalOf(eaten)
  return (
    <DietLink
      text={`Hoy: ${whole(total.kcal)} de ${whole(target.kcal)} kcal, ${whole(total.protein)} de ${whole(target.protein)} g de proteína`}
      meter={<Meter label="Calorías de hoy" value={total.kcal} max={target.kcal} />}
    />
  )
}

function DietLink({ text, meter }: { text: string; meter?: React.ReactNode }) {
  return (
    <Link to="/dietas" className="flex min-h-16 items-center gap-4 rounded-2xl bg-surface px-5 py-3">
      <UtensilsCrossed size={24} className="shrink-0 text-accent-ink" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">Dietas</span>
        <span className="block text-sm text-pretty text-muted">{text}</span>
        {meter && <span className="mt-2 mb-1 block">{meter}</span>}
      </span>
      <ChevronRight size={22} className="shrink-0" aria-hidden />
    </Link>
  )
}
