import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { MUSCLES, type Muscle } from '@/features/exercises/catalog'
import type { Workout } from '@/features/workout/model'
import { addWeeks, shortDate, weekDays, weekKey } from '@/lib/time'
import { Sheet } from '@/ui/Sheet'
import { muscleSets, workoutsOfWeek } from './stats'

const WEEKS_SHOWN = 8
/** Los que conviene no olvidar; los pequeños ya trabajan con ellos. */
const MAIN: Muscle[] = ['pecho', 'espalda', 'hombros', 'biceps', 'triceps', 'abdomen', 'cuadriceps', 'gluteos', 'isquios']
/** Con más, la lista no ayuda: es que la semana acaba de empezar. */
const MAX_MISSING = 4

/** Series semanales de cada músculo; al tocar uno se ve su evolución. */
export function MuscleVolume({ workouts }: { workouts: Workout[] }) {
  const [week, setWeek] = useState(() => new Date())
  const [muscle, setMuscle] = useState<Muscle | null>(null)
  const isCurrent = weekKey(week) === weekKey(Date.now())
  const isFirst = weekKey(week) <= weekKey(workouts.at(-1)!.startedAt)
  const days = weekDays(week)

  const sets = muscleSets(workoutsOfWeek(workouts, week))
  const rows = [...sets].sort((a, b) => b[1] - a[1])
  const max = Math.max(1, ...sets.values())
  const missing = MAIN.filter((m) => !sets.has(m))

  return (
    <section className="rounded-2xl bg-surface p-4">
      <h2 className="text-lg font-semibold">Músculos trabajados</h2>
      <p className="mt-0.5 text-sm text-pretty text-muted">
        Series que has hecho de cada músculo. Toca uno para ver las últimas semanas.
      </p>
      <div className="mt-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setWeek(addWeeks(week, -1))}
          disabled={isFirst}
          aria-label="Semana anterior"
          className="-ml-3 grid size-11 place-items-center disabled:opacity-30"
        >
          <ChevronLeft size={22} aria-hidden />
        </button>
        <p className="font-medium" aria-live="polite">
          {isCurrent ? 'Esta semana' : `${shortDate(days[0]!.getTime())} a ${shortDate(days[6]!.getTime())}`}
        </p>
        <button
          type="button"
          onClick={() => setWeek(addWeeks(week, 1))}
          disabled={isCurrent}
          aria-label="Semana siguiente"
          className="-mr-3 grid size-11 place-items-center disabled:opacity-30"
        >
          <ChevronRight size={22} aria-hidden />
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="py-3 text-muted">{isCurrent ? 'Aún no hay series esta semana.' : 'No entrenaste esa semana.'}</p>
      ) : (
        <ul>
          {rows.map(([id, count]) => (
            <li key={id}>
              <button type="button" onClick={() => setMuscle(id)} className="flex min-h-11 w-full flex-wrap items-center gap-x-3 text-left">
                <span className="w-[6rem] shrink-0 text-sm font-medium">{MUSCLES[id]}</span>
                <span className="flex min-w-[100px] flex-1 items-center gap-3">
                  <span className="flex-1">
                    <span className="block h-3 rounded-r bg-accent-bar" style={{ width: `${(count / max) * 100}%` }} />
                  </span>
                  <span className="w-[2.25rem] shrink-0 text-right font-mono text-sm font-semibold">
                    {Math.max(1, Math.round(count))}
                    <span className="sr-only"> series. Ver evolución</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {rows.length > 0 && missing.length > 0 && missing.length <= MAX_MISSING && (
        <p className="mt-2 text-sm text-pretty text-muted">Sin trabajar: {missing.map((m) => MUSCLES[m].toLowerCase()).join(', ')}.</p>
      )}

      <Sheet open={muscle !== null} title={muscle ? MUSCLES[muscle] : ''} onClose={() => setMuscle(null)}>
        {muscle && <WeeklySets muscle={muscle} workouts={workouts} />}
      </Sheet>
    </section>
  )
}

/** Columnas de las últimas semanas, todas con su número: no hace falta eje. */
function WeeklySets({ muscle, workouts }: { muscle: Muscle; workouts: Workout[] }) {
  const weeks = Array.from({ length: WEEKS_SHOWN }, (_, i) => {
    const day = addWeeks(Date.now(), i - WEEKS_SHOWN + 1)
    return { monday: weekDays(day)[0]!, sets: muscleSets(workoutsOfWeek(workouts, day)).get(muscle) ?? 0 }
  })
  const max = Math.max(1, ...weeks.map((w) => w.sets))
  return (
    <>
      <p className="mb-4 text-muted">Series en las últimas {WEEKS_SHOWN} semanas</p>
      <ol className="flex gap-1">
        {weeks.map(({ monday, sets }, i) => (
          <li key={i} className="flex min-w-0 flex-1 flex-col items-center">
            <span className="sr-only">Semana del {monday.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}:</span>
            <span className="flex h-40 w-full flex-col items-center justify-end border-b border-line">
              <span className="mb-1 font-mono text-sm font-semibold">{Math.round(sets)}</span>
              <span
                className={`w-6 max-w-full rounded-t ${i === WEEKS_SHOWN - 1 ? 'bg-accent-bar' : 'bg-control'}`}
                style={{ height: `${(sets / max) * 82}%` }}
              />
            </span>
            <span className="mt-1.5 text-center text-sm text-muted" aria-hidden>
              {monday.getDate()}
              {/* El mes, solo donde cambia: así caben ocho columnas en pantallas estrechas. */}
              {(i === 0 || weeks[i - 1]!.monday.getMonth() !== monday.getMonth()) && (
                <span className="block">{monday.toLocaleDateString('es-ES', { month: 'short' })}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-muted">Cada columna empieza el lunes indicado. La última es la semana en curso.</p>
    </>
  )
}
