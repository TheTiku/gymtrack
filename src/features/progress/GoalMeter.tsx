import { Check } from 'lucide-react'
import { useAccount } from '@/app/account'
import type { Workout } from '@/features/workout/model'
import { Meter } from '@/ui/Meter'
import { formatGoal, goalProgress, goalTitle, type TrainingGoal } from './goals'

export function GoalMeter({ goal, workouts }: { goal: TrainingGoal; workouts: Workout[] }) {
  const { units } = useAccount().profile
  const value = goalProgress(goal, workouts)
  const title = goalTitle(goal)
  return (
    <span className="block w-full">
      <span className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
        <span className="font-medium whitespace-nowrap">{title}</span>
        <span className="flex shrink-0 items-center gap-1.5 font-mono font-semibold">
          {value >= goal.target && <Check size={16} strokeWidth={3} className="text-accent-ink" aria-label="Cumplida" />}
          {/* La unidad, solo al final, para que quepa en una línea. */}
          {formatGoal(goal.metric, value, units).replace(` ${units}`, '')} / {formatGoal(goal.metric, goal.target, units)}
        </span>
      </span>
      <Meter label={title} value={value} max={goal.target} />
    </span>
  )
}
