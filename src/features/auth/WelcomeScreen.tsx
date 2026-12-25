import { ClipboardList, Dumbbell, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Notice } from '@/ui/Notice'
import { authCodeMessage } from './authErrors'
import { sessionStore } from './session'

const link = 'flex min-h-16 items-center justify-center rounded-xl px-5 text-xl font-semibold transition active:scale-[0.98]'

const POINTS = [
  [ClipboardList, 'Te hacemos tu rutina en un minuto'],
  [Dumbbell, 'Te enseñamos a hacer cada ejercicio'],
  [TrendingUp, 'Ves cuánto mejoras cada semana'],
] as const

/** `hasData`: ya usaba la app sin cuenta en este dispositivo, así que solo le falta crearla. */
export function WelcomeScreen({ hasData }: { hasData?: boolean }) {
  const { redirectError } = sessionStore.use()
  return (
    <main className="enter mx-auto flex min-h-dvh max-w-lg flex-col px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-2.5 font-semibold">
        <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="size-8" />
        GymTrack
      </div>

      <div className="my-auto py-10">
        {hasData ? (
          <>
            <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-balance">Crea tu cuenta para seguir</h1>
            <p className="mt-4 text-lg text-pretty text-muted">
              Tus entrenos y tus datos no se pierden: pasan a tu cuenta y podrás verlos en cualquier móvil.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-5xl leading-[1.02] font-extrabold tracking-tighter text-balance">Que cada serie cuente.</h1>
            <ul className="mt-8 space-y-5">
              {POINTS.map(([Icon, text]) => (
                <li key={text} className="flex items-center gap-4 text-lg text-pretty">
                  <Icon size={28} className="shrink-0 text-accent-ink" aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="space-y-3">
        {redirectError && <Notice tone="error">{authCodeMessage(redirectError)}</Notice>}
        <Link to={hasData ? '/acceso?modo=crear' : '/empezar'} className={`${link} bg-accent text-on-accent`}>
          {hasData ? 'Crear mi cuenta' : 'Empezar'}
        </Link>
        <Link to="/acceso" className={`${link} bg-raised`}>
          Ya tengo cuenta
        </Link>
      </div>
    </main>
  )
}
