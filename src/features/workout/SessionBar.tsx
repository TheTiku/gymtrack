import { ChevronUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { clock, useNow } from '@/lib/time'
import { workedTime } from './activeTime'
import { useDraft, type Draft } from './session'

/** Acceso permanente al entreno en curso mientras se navega por la app. */
export function SessionBar() {
  const draft = useDraft()
  return draft && <Bar draft={draft} />
}

function Bar({ draft }: { draft: Draft }) {
  const restEndsAt = draft.rest?.endsAt
  const now = useNow()
  return (
    <Link to="/entreno" className="block border-b border-line bg-surface">
      <span className="mx-auto flex min-h-14 max-w-lg items-center gap-3 px-5">
        <span className="flex-1 font-semibold">{restEndsAt ? 'Descansando' : 'Entreno en curso'}</span>
        <span className="font-mono font-bold text-accent-ink">
          {clock(restEndsAt ? Math.ceil((restEndsAt - now) / 1000) : workedTime(draft, now) / 1000)}
        </span>
        <ChevronUp size={22} aria-hidden />
      </span>
    </Link>
  )
}
