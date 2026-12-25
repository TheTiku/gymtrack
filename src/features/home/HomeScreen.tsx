import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { Avatar } from '@/features/profile/Avatar'
import { NextWorkout } from '@/features/routines/NextWorkout'
import { useWorkouts } from '@/features/workout/model'
import { Page } from '@/ui/Page'
import { greeting } from './greeting'
import { WeekSummary } from './WeekSummary'

const DietCard = lazy(() => import('./DietCard'))

/** Tres cosas y nada más: qué toca hoy, cómo va la semana y la comida. */
export function HomeScreen() {
  const { owner, profile } = useAccount()
  const workouts = useWorkouts(owner)
  if (!workouts) return null
  return (
    <Page
      title={greeting(profile.name)}
      action={
        <Link to="/perfil" aria-label="Perfil" className="shrink-0 rounded-full">
          <Avatar profile={profile} className="size-12" />
        </Link>
      }
    >
      <div className="space-y-4">
        <NextWorkout />
        <WeekSummary workouts={workouts} />
        {/* Aparte: los platos y alimentos no hacen falta para abrir la app. */}
        <Suspense fallback={<div className="h-24 rounded-3xl bg-surface" />}>
          <DietCard />
        </Suspense>
      </div>
    </Page>
  )
}
