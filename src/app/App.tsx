import { lazy, Suspense, useEffect, useState } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthScreen } from '@/features/auth/AuthScreen'
import { NewPasswordScreen } from '@/features/auth/NewPasswordScreen'
import { isGuest, sessionStore } from '@/features/auth/session'
import { WelcomeScreen } from '@/features/auth/WelcomeScreen'
import { WorkoutDetailScreen } from '@/features/history/WorkoutDetailScreen'
import { HomeScreen } from '@/features/home/HomeScreen'
import { isNewUser } from '@/features/onboarding/newUser'
import { useProfile } from '@/features/profile/profile'
import { ProfileScreen } from '@/features/profile/ProfileScreen'
import { ExerciseProgressScreen } from '@/features/progress/ExerciseProgressScreen'
import { ProgressScreen } from '@/features/progress/ProgressScreen'
import { TrainScreen } from '@/features/train/TrainScreen'
import { LiveWorkoutScreen } from '@/features/workout/LiveWorkoutScreen'
import { loadDraft, unloadDraft } from '@/features/workout/session'
import { saveImagesForOffline } from '@/lib/pwa'
import { applyTheme, onSystemThemeChange } from '@/lib/theme'
import { BannerHost } from '@/ui/Banner'
import { RoutineScreen, TemplateScreen } from '@/features/routines/RoutineScreen'
import { AccountContext } from './account'
import { TabLayout } from './BottomNav'
import { ErrorScreen } from './ErrorScreen'
import { UpdateGate } from './UpdateGate'

// Solo se ve la primera vez.
const Onboarding = lazy(() => import('@/features/onboarding/Onboarding'))

// El editor incluye la librería de arrastrar y soltar: se descarga al usarlo.
const RoutineEditor = lazy(() => import('@/features/routines/RoutineEditor'))
const GeneratorScreen = lazy(() => import('@/features/routines/GeneratorScreen'))

// Alimentos, platos y planes solo hacen falta al entrar en Dietas.
const DietScreen = lazy(() => import('@/features/diet/DietScreen'))
const DietRoutes = lazy(() => import('@/features/diet/DietRoutes'))
const DataScreen = lazy(() => import('@/features/backup/DataScreen'))

// HashRouter: GitHub Pages no redirige rutas desconocidas a index.html.
export function App() {
  const { account, recovering } = sessionStore.use()
  return (
    <ErrorScreen>
      <HashRouter>
        <ScrollToTop />
        {recovering ? <NewPasswordScreen /> : account ? <SignedInApp owner={account.owner} /> : <SignedOutApp />}
      </HashRouter>
    </ErrorScreen>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  // Con llaves: scrollTo devuelve una promesa en navegadores recientes.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

const SignedOutApp = () => (
  <UpdateGate>
    <Routes>
      <Route path="/" element={<WelcomeScreen />} />
      <Route path="/acceso" element={<AuthScreen />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </UpdateGate>
)

function SignedInApp({ owner }: { owner: string }) {
  const profile = useProfile(owner)
  const { account, expired } = sessionStore.use()
  const [stage, setStage] = useState<'loading' | 'new' | 'ready'>('loading')

  useEffect(() => {
    let current = true
    setStage('loading')
    void Promise.all([loadDraft(owner), isNewUser(owner)]).then(([, isNew]) => current && setStage(isNew ? 'new' : 'ready'))
    return () => {
      current = false
      unloadDraft()
    }
  }, [owner])

  useEffect(() => void saveImagesForOffline(), [])

  useEffect(() => {
    if (!profile) return
    const apply = () => applyTheme(profile.theme, profile.accent)
    apply()
    return onSystemThemeChange(apply)
  }, [profile?.theme, profile?.accent])

  if (!profile || !account) return null
  if (stage === 'loading') return <Preparing />
  return (
    <AccountContext value={{ owner, profile }}>
      <UpdateGate>
        <BannerHost />
        <Suspense fallback={null}>
          {stage === 'new' ? <Onboarding onDone={() => setStage('ready')} /> : <Routes>
            <Route element={<TabLayout />}>
              <Route index element={<HomeScreen />} />
              <Route path="/entrenar" element={<TrainScreen />} />
              <Route path="/dietas" element={<DietScreen />} />
              <Route path="/progreso" element={<ProgressScreen />} />
            </Route>
            <Route path="/entreno" element={<LiveWorkoutScreen />} />
            <Route path="/historial" element={<Navigate to="/progreso" replace />} />
            <Route path="/historial/:id" element={<WorkoutDetailScreen />} />
            <Route path="/progreso/:id" element={<ExerciseProgressScreen />} />
            <Route path="/rutina/:id" element={<RoutineScreen />} />
            <Route path="/rutina/:id/editar" element={<RoutineEditor />} />
            <Route path="/plantilla/:id" element={<TemplateScreen />} />
            <Route path="/generar" element={<GeneratorScreen />} />
            <Route path="/dietas/*" element={<DietRoutes />} />
            <Route path="/perfil" element={<ProfileScreen />} />
            <Route path="/perfil/datos" element={<DataScreen />} />
            {(isGuest(account) || expired) && <Route path="/acceso" element={<AuthScreen />} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>}
        </Suspense>
      </UpdateGate>
    </AccountContext>
  )
}

/** Solo da tiempo a verlo con una cuenta sin datos en este móvil, mientras se traen de la nube. */
const Preparing = () => (
  <p className="appear grid min-h-dvh place-items-center text-lg text-muted" role="status">
    Preparando tu app…
  </p>
)
