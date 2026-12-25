import { lazy, Suspense, useEffect, useState } from 'react'
import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { AuthScreen } from '@/features/auth/AuthScreen'
import { isGuest, sessionStore } from '@/features/auth/session'
import { WelcomeScreen } from '@/features/auth/WelcomeScreen'
import { WorkoutDetailScreen } from '@/features/history/WorkoutDetailScreen'
import { HomeScreen } from '@/features/home/HomeScreen'
import { currentStep, saveAnswers } from '@/features/onboarding/answers'
import { finishOnboarding, prepareUser } from '@/features/onboarding/newUser'
import { saveProfile, useProfile } from '@/features/profile/profile'
import { ProfileScreen } from '@/features/profile/ProfileScreen'
import { ExerciseProgressScreen } from '@/features/progress/ExerciseProgressScreen'
import { ProgressScreen } from '@/features/progress/ProgressScreen'
import { TrainScreen } from '@/features/train/TrainScreen'
import { LiveWorkoutScreen } from '@/features/workout/LiveWorkoutScreen'
import { loadDraft, unloadDraft } from '@/features/workout/session'
import { saveImagesForOffline } from '@/lib/pwa'
import { isCloudConfigured } from '@/lib/supabase'
import { applyTheme, onSystemThemeChange } from '@/lib/theme'
import { BannerHost } from '@/ui/Banner'
import { FreshStart, ScrollPosition, useGoBack } from '@/ui/navigation'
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
const TodayScreen = lazy(() => import('@/features/train/TodayScreen'))
const MonthScreen = lazy(() => import('@/features/progress/MonthScreen'))
const ProgramScreen = lazy(() => import('@/features/routines/ProgramScreen'))
const CircuitScreen = lazy(() => import('@/features/circuits/CircuitScreen'))
const StretchScreen = lazy(() => import('@/features/stretches/StretchScreen'))
const HelpScreen = lazy(() => import('@/features/help/HelpScreen'))
const DataScreen = lazy(() => import('@/features/backup/DataScreen'))

// HashRouter: GitHub Pages no redirige rutas desconocidas a index.html.
export function App() {
  const { account } = sessionStore.use()
  // La cuenta es obligatoria. Quien ya usaba la app sin ella conserva sus datos, que pasan a la cuenta al crearla.
  const needsAccount = isCloudConfigured && account !== null && isGuest(account)
  const signedIn = account !== null && !needsAccount
  return (
    <ErrorScreen>
      <HashRouter>
        <ScrollPosition />
        <FreshStart signedIn={signedIn} />
        {signedIn ? <SignedInApp owner={account.owner} /> : <SignedOutApp hasData={needsAccount} />}
      </HashRouter>
    </ErrorScreen>
  )
}

const SignedOutApp = ({ hasData }: { hasData: boolean }) => (
  <UpdateGate>
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<WelcomeScreen hasData={hasData} />} />
        <Route path="/empezar" element={<GuidedStart />} />
        <Route path="/acceso" element={<AuthScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </UpdateGate>
)

/** Las preguntas, antes de crear la cuenta: la rutina se guarda al entrar en ella. */
function GuidedStart() {
  const navigate = useNavigate()
  const goBack = useGoBack('/')
  const next = '/acceso?modo=crear'
  return (
    <Onboarding
      finishLabel="Crear mi cuenta"
      finishText="Último paso: así tu rutina queda guardada y la tendrás en cualquier móvil."
      onBack={goBack}
      onFinish={(answers) => {
        saveAnswers(answers)
        navigate(next)
      }}
      onSkip={() => {
        saveAnswers({ skipped: true })
        navigate(next)
      }}
    />
  )
}

function SignedInApp({ owner }: { owner: string }) {
  const profile = useProfile(owner)
  const { account, expired } = sessionStore.use()
  const [stage, setStage] = useState<'loading' | 'new' | 'ready'>('loading')

  useEffect(() => {
    let current = true
    setStage('loading')
    void Promise.all([loadDraft(owner), prepareUser(owner)]).then(([, isNew]) => current && setStage(isNew ? 'new' : 'ready'))
    return () => {
      current = false
      unloadDraft()
    }
  }, [owner])

  useEffect(() => void saveImagesForOffline(), [])

  // Deja atrás las preguntas también en el historial: si no, el botón atrás parecería no hacer nada en Inicio.
  const leaveQuestions = () => {
    const answered = currentStep() - 1
    setStage('ready')
    if (answered > 0) window.history.go(-answered)
  }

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
          {stage === 'new' ? <Onboarding
            finishLabel="Ir a Inicio"
            finishText="Puedes cambiarla cuando quieras en Entrenar."
            onFinish={(answers) => void finishOnboarding(owner, answers).then(leaveQuestions)}
            onSkip={() => void saveProfile(owner, {}).then(leaveQuestions)}
          /> : <Routes>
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
            <Route path="/rutina/:id/programa" element={<ProgramScreen />} />
            <Route path="/rutina/:id/editar" element={<RoutineEditor />} />
            <Route path="/plantilla/:id" element={<TemplateScreen />} />
            <Route path="/generar" element={<GeneratorScreen />} />
            <Route path="/dietas/*" element={<DietRoutes />} />
            <Route path="/mes/:month" element={<MonthScreen />} />
            <Route path="/hoy" element={<TodayScreen />} />
            <Route path="/circuito/:id" element={<CircuitScreen />} />
            <Route path="/estirar/:id" element={<StretchScreen />} />
            <Route path="/ayuda" element={<HelpScreen />} />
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
