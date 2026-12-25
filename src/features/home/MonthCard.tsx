import { CalendarCheck, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { monthKey, monthName, previousMonth } from '@/features/progress/month'
import type { Workout } from '@/features/workout/model'

const DAYS_SHOWN = 7

/** La primera semana del mes, avisa de que ya está el resumen del anterior. */
export function MonthCard({ workouts }: { workouts: Workout[] }) {
  const month = previousMonth(monthKey(Date.now()))
  if (new Date().getDate() > DAYS_SHOWN || !workouts.some((w) => monthKey(w.startedAt) === month)) return null
  return (
    <Link to={`/mes/${month}`} className="flex min-h-20 items-center gap-4 rounded-3xl bg-surface p-5">
      <CalendarCheck size={26} className="shrink-0 text-accent-ink" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold">Tu mes de {monthName(month)}</span>
        <span className="block text-pretty text-muted">Mira lo que has mejorado</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
    </Link>
  )
}
