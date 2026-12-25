import { ChevronUp } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { clock, useNow } from '@/lib/time'
import { workedTime } from './activeTime'
import { useDraft, type Draft } from './session'

/** Acceso permanente al entreno en curso mientras se navega por la app. En Inicio no: ya está arriba, en grande. */
export function SessionBar() {
  const draft = useDraft()
  const { pathname } = useLocation()
  if (!draft || pathname === '/') return null
  return (
    <Link to="/entreno" className="block border-b border-line bg-surface">
      <span className="mx-auto flex min-h-14 max-w-lg items-center gap-3 px-5">
        <SessionClock draft={draft} />
        <ChevronUp size={22} aria-hidden />
      </span>
    </Link>
  )
}

/** El descanso que queda o, si no se está descansando, lo que se lleva entrenado. */
export function SessionClock({ draft, label = 'Entreno en curso' }: { draft: Draft; label?: string }) {
  const now = useNow()
  const rest = draft.rest?.endsAt
  return (
    <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3">
      <span className="font-semibold">{rest ? 'Descansando' : label}</span>
      <span className="font-mono font-bold text-accent-ink">
        {clock(rest ? Math.ceil((rest - now) / 1000) : workedTime(draft, now) / 1000)}
      </span>
    </span>
  )
}
