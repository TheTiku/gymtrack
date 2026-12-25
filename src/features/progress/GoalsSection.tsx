import { useState } from 'react'
import { Dumbbell, Flame, Plus, Trophy, Weight, type LucideIcon } from 'lucide-react'
import { useAccount } from '@/app/account'
import { useWorkouts } from '@/features/workout/model'
import { fromKg, toKg } from '@/lib/units'
import { Button } from '@/ui/Button'
import { Meter } from '@/ui/Meter'
import { NumberInput } from '@/ui/NumberInput'
import { Segmented } from '@/ui/Segmented'
import { Sheet } from '@/ui/Sheet'
import { achievementsOf, formatLevel, type Achievement, type AchievementId } from './achievements'
import { GoalMeter } from './GoalMeter'
import { deleteGoal, goalId, saveGoal, useGoals, type GoalMetric, type GoalPeriod, type TrainingGoal } from './goals'
import { streakOf } from './stats'

const ACHIEVEMENTS: Record<AchievementId, { title: string; icon: LucideIcon }> = {
  entrenos: { title: 'Entrenos completados', icon: Dumbbell },
  racha: { title: 'Mejor racha', icon: Flame },
  volumen: { title: 'Peso total levantado', icon: Weight },
  records: { title: 'Récords de peso', icon: Trophy },
}

const weeks = (n: number) => `${n} ${n === 1 ? 'semana' : 'semanas'}`

export function GoalsSection() {
  const { owner } = useAccount()
  const workouts = useWorkouts(owner)
  const goals = useGoals(owner)
  const [editing, setEditing] = useState<TrainingGoal | 'new' | null>(null)
  if (!workouts || !goals) return null
  const streak = streakOf(workouts)

  return (
    <div className="space-y-7">
      <section className="flex items-center gap-4 rounded-2xl bg-surface p-5">
        <Flame size={36} className={streak.current ? 'text-accent-ink' : 'text-muted'} aria-hidden />
        <div>
          <h2 className="text-sm text-muted">Racha actual</h2>
          <p className="text-2xl font-bold">{weeks(streak.current)}</p>
          <p className="mt-0.5 text-sm text-pretty text-muted">
            {streak.current > 0 && !streak.trainedThisWeek
              ? 'Entrena antes del lunes para no perderla.'
              : 'Suma cada semana con al menos un entreno.'}
            {streak.best > streak.current && ` Tu mejor racha: ${weeks(streak.best)}.`}
          </p>
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Metas</h2>
        {goals.length === 0 && (
          <p className="mb-4 text-pretty text-muted">Ponte una meta semanal o mensual de días de entreno, tiempo o peso total.</p>
        )}
        <ul className="mb-3 space-y-2">
          {goals.map((goal) => (
            <li key={goalId(goal)}>
              <button type="button" onClick={() => setEditing(goal)} className="w-full rounded-2xl bg-surface p-4 text-left">
                <GoalMeter goal={goal} workouts={workouts} />
                <span className="sr-only">Editar meta</span>
              </button>
            </li>
          ))}
        </ul>
        <Button variant={goals.length ? 'secondary' : 'primary'} onClick={() => setEditing('new')}>
          <Plus size={20} aria-hidden />
          Añadir meta
        </Button>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold">Logros</h2>
        <ul className="divide-y divide-line">
          {achievementsOf(workouts).map((a) => (
            <AchievementRow key={a.id} achievement={a} />
          ))}
        </ul>
      </section>

      <Sheet
        open={editing !== null}
        title={editing === 'new' ? 'Nueva meta' : 'Editar meta'}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <GoalForm goals={goals} initial={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />
        )}
      </Sheet>
    </div>
  )
}

function AchievementRow({ achievement: { id, value, reached, next } }: { achievement: Achievement }) {
  const { units } = useAccount().profile
  const { title, icon: Icon } = ACHIEVEMENTS[id]
  const last = reached.at(-1)
  return (
    <li className="flex gap-4 py-4">
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-full ${last ? 'bg-accent text-on-accent' : 'bg-raised text-muted'}`}
      >
        <Icon size={24} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm text-muted">{title}</h3>
        <p className="font-semibold">{last ? formatLevel(id, last, units) : 'Aún sin logros'}</p>
        {next ? (
          <>
            <p className="mt-1 mb-2 text-sm text-muted">
              Llevas {formatLevel(id, value, units)}. Siguiente: {formatLevel(id, next, units)}.
            </p>
            <Meter label={`${title}, hacia ${formatLevel(id, next, units)}`} value={value} max={next} />
          </>
        ) : (
          <p className="mt-1 text-sm text-muted">Has conseguido todos.</p>
        )}
      </div>
    </li>
  )
}

const DEFAULT_TARGET: Record<GoalPeriod, Record<GoalMetric, number>> = {
  semana: { entrenos: 3, tiempo: 180, volumen: 10_000 },
  mes: { entrenos: 12, tiempo: 720, volumen: 40_000 },
}

function GoalForm({ goals, initial, onDone }: { goals: TrainingGoal[]; initial: TrainingGoal | null; onDone: () => void }) {
  const { owner, profile } = useAccount()
  const { units } = profile
  const [period, setPeriod] = useState<GoalPeriod>(initial?.period ?? 'semana')
  const [metric, setMetric] = useState<GoalMetric>(initial?.metric ?? 'entrenos')
  // Hasta que se escribe un número se propone el guardado o uno razonable.
  const [typed, setTyped] = useState<number | null | undefined>(undefined)
  const existing = goals.find((g) => g.period === period && g.metric === metric)
  const target = typed === undefined ? (existing?.target ?? DEFAULT_TARGET[period][metric]) : typed
  const isVolume = metric === 'volumen'
  const unit = { entrenos: 'entrenos', tiempo: 'minutos', volumen: units }[metric]

  return (
    <div className="space-y-5">
      {!initial && (
        <>
          <Segmented
            label="Periodo"
            value={period}
            onChange={(p) => {
              setPeriod(p)
              setTyped(undefined)
            }}
            options={[
              { value: 'semana', label: 'Semanal' },
              { value: 'mes', label: 'Mensual' },
            ]}
          />
          <Segmented
            label="Qué quieres medir"
            value={metric}
            onChange={(m) => {
              setMetric(m)
              setTyped(undefined)
            }}
            options={[
              { value: 'entrenos', label: 'Entrenos' },
              { value: 'tiempo', label: 'Tiempo' },
              { value: 'volumen', label: 'Peso total' },
            ]}
          />
        </>
      )}
      <div>
        <p className="mb-1.5 text-sm font-medium" aria-hidden>
          Meta en {unit} {period === 'semana' ? 'por semana' : 'al mes'}
        </p>
        <NumberInput
          key={`${period}-${metric}`}
          label={`Meta en ${unit} ${period === 'semana' ? 'por semana' : 'al mes'}`}
          integer
          max={metric === 'entrenos' ? 100 : 9_999_999}
          placeholder={null}
          value={target === null ? null : isVolume ? Math.round(fromKg(target, units)) : target}
          onChange={(n) => setTyped(n && isVolume ? toKg(n, units) : n)}
        />
      </div>
      {!initial && existing && <p className="text-sm text-pretty text-muted">Ya tienes esta meta: al guardar cambiarás su número.</p>}
      <div className="space-y-3">
        <Button disabled={!target} onClick={() => target && void saveGoal(owner, { period, metric, target }).then(onDone)}>
          Guardar meta
        </Button>
        {initial && (
          <Button variant="ghost" className="text-danger!" onClick={() => void deleteGoal(owner, initial).then(onDone)}>
            Quitar meta
          </Button>
        )}
      </div>
    </div>
  )
}
