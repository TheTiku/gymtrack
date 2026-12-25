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

/** Lo de hoy y nada más: qué toca, cómo va la semana y, si se sigue una dieta, lo comido. */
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
        <Suspense fallback={null}>
          <DietCard />
        </Suspense>
      </div>
    </Page>
  )
}
