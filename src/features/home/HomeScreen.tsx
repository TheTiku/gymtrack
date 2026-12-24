import { ChevronRight, UserRound, UtensilsCrossed } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { streakOf } from '@/features/progress/stats'
import { useWorkouts } from '@/features/workout/model'
import { Page } from '@/ui/Page'
import { greeting } from './greeting'
import { NextWorkout } from '@/features/routines/NextWorkout'
import { WeekSummary } from './WeekSummary'

export function HomeScreen() {
  const { owner, profile } = useAccount()
  const workouts = useWorkouts(owner)
  if (!workouts) return null
  const streak = streakOf(workouts)
  const { title, phrase } = greeting(profile.name, streak)
  return (
    <Page
      title={title}
      action={
        <Link
          to="/perfil"
          aria-label="Perfil"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-raised font-semibold"
        >
          {profile.name ? profile.name.charAt(0).toUpperCase() : <UserRound size={20} aria-hidden />}
        </Link>
      }
    >
      <p className="-mt-4 mb-6 text-muted">{phrase}</p>
      <div className="space-y-4">
        <NextWorkout />
        {!profile.name && (
          <Link to="/perfil" className="flex min-h-16 items-center gap-3 rounded-2xl bg-surface px-5 py-3">
            <span className="flex-1">
              <span className="block font-semibold">Completa tu perfil</span>
              <span className="block text-sm text-muted">Tu nombre, objetivo y unidades</span>
            </span>
            <ChevronRight size={22} aria-hidden />
          </Link>
        )}
        <WeekSummary workouts={workouts} streak={streak} />
        <Link to="/dietas" className="flex min-h-16 items-center gap-4 rounded-2xl bg-surface px-5 py-3">
          <UtensilsCrossed size={24} className="shrink-0 text-accent-ink" aria-hidden />
          <span className="flex-1">
            <span className="block font-semibold">Dietas</span>
            <span className="block text-sm text-muted">Calorías, macros y planes de comida</span>
          </span>
          <ChevronRight size={22} aria-hidden />
        </Link>
      </div>
    </Page>
  )
}
