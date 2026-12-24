import { Link } from 'react-router-dom'
import { Button } from '@/ui/Button'
import { Notice } from '@/ui/Notice'
import { authCodeMessage } from './authErrors'
import { continueAsGuest, sessionStore } from './session'

const link = 'flex min-h-12 items-center justify-center rounded-xl px-5 font-semibold transition active:scale-[0.98]'

export function WelcomeScreen() {
  const { redirectError } = sessionStore.use()
  return (
    <main className="enter mx-auto flex min-h-dvh max-w-lg flex-col px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-2.5 font-semibold">
        <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="size-8" />
        GymTrack
      </div>

      <div className="my-auto py-10">
        <h1 className="text-5xl leading-[1.02] font-extrabold tracking-tighter text-balance">
          Que cada serie cuente.
        </h1>
        <p className="mt-5 max-w-[34ch] text-lg text-pretty text-muted">
          Apunta tus entrenos, sigue tu progreso y ten siempre a mano lo que levantaste la última vez.
        </p>
      </div>

      <div className="space-y-3">
        {redirectError && <Notice tone="error">{authCodeMessage(redirectError)}</Notice>}
        <Link to="/acceso?modo=crear" className={`${link} bg-accent text-on-accent`}>
          Crear cuenta
        </Link>
        <Link to="/acceso" className={`${link} bg-raised`}>
          Ya tengo cuenta
        </Link>
        <Button variant="ghost" onClick={continueAsGuest}>
          Usar sin cuenta
        </Button>
        <p className="text-center text-sm text-pretty text-muted">
          Sin cuenta, tus datos se guardan solo en este dispositivo. Podrás crear una más adelante.
        </p>
      </div>
    </main>
  )
}
