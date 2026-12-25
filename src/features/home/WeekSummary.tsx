import { Check } from 'lucide-react'
import { useAccount } from '@/app/account'
import { useGoals } from '@/features/progress/goals'
import { streakOf } from '@/features/progress/stats'
import type { Workout } from '@/features/workout/model'
import { dayKey, weekDays } from '@/lib/time'

/** Los días entrenados de la semana y una frase que lo resume. El detalle está en Progreso. */
export function WeekSummary({ workouts }: { workouts: Workout[] }) {
  const goal = useGoals(useAccount().owner)?.find((g) => g.period === 'semana' && g.metric === 'entrenos')?.target
  const days = weekDays(new Date())
  const keys = days.map(dayKey)
  const week = workouts.filter((w) => keys.includes(dayKey(w.startedAt)))
  const trained = new Set(week.map((w) => dayKey(w.startedAt)))

  return (
    <section className="rounded-3xl bg-surface p-5">
      <h2 className="text-lg font-semibold">Esta semana</h2>
      <p className="mt-0.5 text-pretty text-muted">{summary(week.length, goal, streakOf(workouts).current)}</p>
      <ul className="mt-4 grid grid-cols-7 gap-1">
        {days.map((date, i) => {
          const done = trained.has(keys[i]!)
          const today = keys[i] === dayKey(Date.now())
          return (
            <li key={keys[i]}>
              <span
                className={`mx-auto grid aspect-square w-full max-w-9 place-items-center rounded-full font-semibold ${done ? 'bg-accent text-on-accent' : today ? 'border-2 border-accent-ink' : 'bg-raised text-muted'}`}
                aria-hidden
              >
                {done ? <Check size={20} strokeWidth={3} /> : 'LMXJVSD'[i]}
              </span>
              <span className="sr-only">
                {date.toLocaleDateString('es-ES', { weekday: 'long' })}
                {today && ', hoy'}
                {done && ', entrenado'}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function summary(done: number, goal: number | undefined, streak: number) {
  if (done === 0) return 'Aún no has entrenado.'
  const count = goal && done < goal ? `Llevas ${done} de ${goal} entrenos.` : `Llevas ${done} ${done === 1 ? 'entreno' : 'entrenos'}.`
  if (goal && done >= goal) return `${count} Meta cumplida.`
  return streak > 1 ? `${count} Ya son ${streak} semanas seguidas.` : count
}
