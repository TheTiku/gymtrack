import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { isCloudConfigured } from '@/lib/supabase'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { Notice } from '@/ui/Notice'
import { BackButton } from '@/ui/Page'
import { authErrorMessage } from './authErrors'
import { readAnswers } from '@/features/onboarding/answers'
import { continueAsGuest, isGuest, sessionStore, signIn, signUp } from './session'

type Mode = 'entrar' | 'crear'

const COPY: Record<Mode, { title: string; submit: string }> = {
  entrar: { title: 'Inicia sesión', submit: 'Entrar' },
  crear: { title: 'Crea tu cuenta', submit: 'Crear cuenta' },
}

export function AuthScreen() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const requested = params.get('modo')
  const mode: Mode = requested === 'crear' ? 'crear' : 'entrar'
  const { account } = sessionStore.use()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<string | null>(null)

  const switchTo = (next: Mode) => {
    setError(null)
    setSent(null)
    setParams(next === 'entrar' ? {} : { modo: next }, { replace: true })
  }

  async function attempt(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    setSent(null)
    try {
      await action()
    } catch (e) {
      setError(authErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    // El servidor no admite más, y su mensaje no lo explica.
    if (mode === 'crear' && new TextEncoder().encode(password).length > 72)
      return setError('Esa contraseña es demasiado larga. Usa 72 caracteres como máximo.')
    void attempt(async () => {
      if (mode === 'entrar') return signIn(email, password)
      if (await signUp(email, password))
        setSent('Te hemos enviado un correo para confirmar la cuenta. Si ya tenías una, inicia sesión.')
    })
  }

  // Sin pasar otra vez por las preguntas de la entrada.
  const home = account && !isGuest(account) ? '/perfil' : '/'
  const answers = readAnswers()
  const hasRoutine = mode === 'crear' && answers !== null && !('skipped' in answers)

  const disabled = !isCloudConfigured || busy

  return (
    <main className="enter mx-auto min-h-dvh max-w-lg px-6 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-10">
      <BackButton to={home} onClick={() => navigate(home, { replace: true })} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance">{COPY[mode].title}</h1>
      {account && isGuest(account) && (
        <p className="mt-2 text-pretty text-muted">Lo que ya has guardado en este dispositivo se añadirá a tu cuenta.</p>
      )}

      {hasRoutine && (
        <p className="mt-2 text-pretty text-muted">Es el último paso. Con ella, tu rutina y tus entrenos quedan guardados.</p>
      )}

      <div className="mt-6 space-y-4">
        {!isCloudConfigured && (
          <>
            <Notice>Esta copia de la app no tiene configuradas las cuentas.</Notice>
            <Button variant="secondary" onClick={continueAsGuest}>
              Usarla solo en este dispositivo
            </Button>
          </>
        )}

        <form onSubmit={submit} className="space-y-4">
          <Field
            label="Correo electrónico"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            label="Contraseña"
            type={visible ? 'text' : 'password'}
            name="password"
            autoComplete={mode === 'crear' ? 'new-password' : 'current-password'}
            minLength={mode === 'crear' ? 8 : undefined}
            hint={mode === 'crear' ? 'Mínimo 8 caracteres. Apúntala: no se puede recuperar.' : undefined}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
            <input type="checkbox" className="size-5 accent-(--accent)" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
            Ver la contraseña
          </label>
          {error && <Notice tone="error">{error}</Notice>}
          {sent && <Notice>{sent}</Notice>}
          <Button type="submit" disabled={disabled} loading={busy}>
            {COPY[mode].submit}
          </Button>
        </form>

        <Button variant="ghost" onClick={() => switchTo(mode === 'crear' ? 'entrar' : 'crear')}>
          {mode === 'crear' ? 'Ya tengo cuenta' : 'Crear una cuenta'}
        </Button>
      </div>
    </main>
  )
}
