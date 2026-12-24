import { Check, ChevronRight, Flame } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { GoalMeter } from '@/features/progress/GoalMeter'
import { useGoals } from '@/features/progress/goals'
import type { Streak } from '@/features/progress/stats'
import { workoutTotals, type Workout } from '@/features/workout/model'
import { dayKey, duration, weekDays } from '@/lib/time'
import { formatVolume } from '@/lib/units'

export function WeekSummary({ workouts, streak }: { workouts: Workout[]; streak: Streak }) {
  const { owner, profile } = useAccount()
  const goals = useGoals(owner)?.filter((g) => g.period === 'semana') ?? []

  const days = weekDays(new Date())
  const keys = days.map(dayKey)
  const week = workouts.filter((w) => keys.includes(dayKey(w.startedAt)))
  const trained = new Set(week.map((w) => dayKey(w.startedAt)))
  const totals = week.map(workoutTotals)
  const sum = (key: 'sets' | 'volume' | 'ms') => totals.reduce((acc, t) => acc + t[key], 0)

  return (
    <section className="rounded-2xl bg-surface p-5">
      <h2 className="font-semibold">Esta semana</h2>
      <ul className="mt-4 grid grid-cols-7">
        {days.map((date, i) => {
          const done = trained.has(keys[i]!)
          const today = keys[i] === dayKey(Date.now())
          return (
            <li key={keys[i]} className="flex flex-col items-center gap-1.5">
              <span className={`text-xs ${today ? 'font-bold text-accent-ink' : 'text-muted'}`} aria-hidden>
                {'LMXJVSD'[i]}
              </span>
              <span
                className={`grid size-9 place-items-center rounded-full font-mono text-sm ${done ? 'bg-accent text-on-accent' : today ? 'border border-accent-ink' : 'bg-raised text-muted'}`}
              >
                {done ? <Check size={18} strokeWidth={3} aria-hidden /> : date.getDate()}
                <span className="sr-only">{done ? `${date.getDate()}, entrenado` : ''}</span>
              </span>
            </li>
          )
        })}
      </ul>
      {week.length === 0 ? (
        <p className="mt-4 text-muted">Aún no has entrenado esta semana.</p>
      ) : (
        <dl className="mt-5 grid grid-cols-3 gap-2">
          {[
            [week.length === 1 ? 'Entreno' : 'Entrenos', String(week.length)],
            ['Tiempo', duration(sum('ms'))],
            ['Volumen', formatVolume(sum('volume'), profile.units)],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-mono font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Link to="/progreso?ver=metas" className="mt-4 -mb-2 block border-t border-line pt-1">
        <span className="flex min-h-12 items-center gap-2.5 font-medium">
          <Flame size={20} className={streak.current ? 'text-accent-ink' : 'text-muted'} aria-hidden />
          <span className="flex-1">
            {streak.current === 0 ? 'Rachas, metas y logros' : `Racha: ${streak.current} ${streak.current === 1 ? 'semana' : 'semanas'}`}
          </span>
          <ChevronRight size={20} className="text-muted" aria-hidden />
        </span>
        {goals.length > 0 && (
          <span className="mt-1 mb-3 block space-y-4">
            {goals.map((goal) => (
              <GoalMeter key={goal.metric} goal={goal} workouts={workouts} />
            ))}
          </span>
        )}
      </Link>
    </section>
  )
}
