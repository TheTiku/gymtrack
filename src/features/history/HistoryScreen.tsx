import { useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { getExercise } from '@/features/exercises/catalog'
import { useWorkouts, workoutTotals, type SavedWorkout } from '@/features/workout/model'
import { dayKey, duration, monthGrid } from '@/lib/time'
import { formatVolume } from '@/lib/units'
import { Button } from '@/ui/Button'
import { EmptyState, Page } from '@/ui/Page'

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export function HistoryScreen() {
  const { owner } = useAccount()
  const workouts = useWorkouts(owner)
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [day, setDay] = useState<string | null>(null)
  if (!workouts) return null

  const trained = new Set(workouts.map((w) => dayKey(w.startedAt)))
  const monthKey = dayKey(month).slice(0, 7)
  const visible = workouts.filter((w) => dayKey(w.startedAt).startsWith(day ?? monthKey))

  // Lo más reciente anterior al mes que se ve; si no hay, lo último que se haya hecho.
  const nearest = workouts.find((w) => dayKey(w.startedAt) < monthKey) ?? workouts[0]
  const move = (delta: number) => {
    setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1))
    setDay(null)
  }

  return (
    <Page title="Historial">
      <section aria-label="Calendario" className="rounded-2xl bg-surface p-3">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => move(-1)} aria-label="Mes anterior" className="grid size-11 place-items-center">
            <ChevronLeft size={22} aria-hidden />
          </button>
          <h2 className="font-semibold" aria-live="polite">
            {capitalize(month.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }))}
          </h2>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={monthKey >= dayKey(Date.now()).slice(0, 7)}
            aria-label="Mes siguiente"
            className="grid size-11 place-items-center disabled:opacity-30"
          >
            <ChevronRight size={22} aria-hidden />
          </button>
        </div>
        <div className="grid grid-cols-7 pb-1 text-center text-xs text-muted" aria-hidden>
          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {monthGrid(month.getFullYear(), month.getMonth()).map((date) => {
            const key = dayKey(date)
            if (!key.startsWith(monthKey)) return <span key={key} />
            const isToday = key === dayKey(Date.now())
            const base = 'mx-auto grid size-11 place-items-center rounded-full font-mono text-sm'
            if (!trained.has(key))
              return (
                <span key={key} className={`${base} ${isToday ? 'font-bold text-accent-ink' : 'text-muted'}`}>
                  {date.getDate()}
                </span>
              )
            return (
              <button
                key={key}
                type="button"
                aria-label={`${date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}, entrenado`}
                aria-pressed={day === key}
                onClick={() => setDay(day === key ? null : key)}
                className={`${base} border-4 border-surface bg-accent font-bold text-on-accent ${day === key ? 'outline-2 -outline-offset-2 outline-ink' : ''}`}
              >
                {date.getDate()}
              </button>
            )
          })}
        </div>
      </section>

      <div className="mt-5 space-y-3">
        {visible.map((w) => (
          <WorkoutRow key={w.id} workout={w} />
        ))}
        {visible.length === 0 && (
          <EmptyState icon={CalendarDays} title={workouts.length ? 'Sin entrenos este mes' : 'Sin sesiones todavía'}>
            {workouts.length ? 'Usa las flechas para ver otros meses.' : 'Los días que entrenes aparecerán en el calendario.'}
          </EmptyState>
        )}
        {visible.length === 0 && nearest && (
          <Button
            variant="secondary"
            onClick={() => {
              const at = new Date(nearest.startedAt)
              setMonth(new Date(at.getFullYear(), at.getMonth(), 1))
              setDay(null)
            }}
          >
            Ver {new Date(nearest.startedAt).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
          </Button>
        )}
      </div>
    </Page>
  )
}

function WorkoutRow({ workout }: { workout: SavedWorkout }) {
  const { units } = useAccount().profile
  const { sets, volume, ms } = workoutTotals(workout)
  return (
    <Link to={`/historial/${workout.id}`} className="flex items-center gap-3 rounded-2xl bg-surface p-4">
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted">
          {capitalize(new Date(workout.startedAt).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' }))}
        </span>
        <span className="block truncate font-semibold">{workout.name}</span>
        <span className="mt-0.5 block truncate text-sm text-muted">
          {workout.exercises.map((e) => getExercise(e.exerciseId).name).join(', ')}
        </span>
        <span className="mt-2 flex flex-wrap gap-x-4 font-mono text-sm">
          <span>{duration(ms)}</span>
          <span>{sets === 1 ? '1 serie' : `${sets} series`}</span>
          {volume > 0 && <span>{formatVolume(volume, units)}</span>}
        </span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
    </Link>
  )
}
