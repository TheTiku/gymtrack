import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { isCloudConfigured } from '@/lib/supabase'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { Notice } from '@/ui/Notice'
import { BackButton } from '@/ui/Page'
import { authErrorMessage } from './authErrors'
import { GoogleLogo } from './GoogleLogo'
import { isGuest, requestPasswordReset, sessionStore, signIn, signInWithGoogle, signUp } from './session'

type Mode = 'entrar' | 'crear' | 'recuperar'

const COPY: Record<Mode, { title: string; submit: string }> = {
  entrar: { title: 'Inicia sesión', submit: 'Entrar' },
  crear: { title: 'Crea tu cuenta', submit: 'Crear cuenta' },
  recuperar: { title: 'Recupera tu contraseña', submit: 'Enviar enlace' },
}

export function AuthScreen() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('modo')
  const mode: Mode = requested === 'crear' || requested === 'recuperar' ? requested : 'entrar'
  const { account } = sessionStore.use()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState<'form' | 'google' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<string | null>(null)

  const switchTo = (next: Mode) => {
    setError(null)
    setSent(null)
    setParams(next === 'entrar' ? {} : { modo: next }, { replace: true })
  }

  async function attempt(kind: 'form' | 'google', action: () => Promise<void>) {
    setBusy(kind)
    setError(null)
    setSent(null)
    try {
      await action()
    } catch (e) {
      setError(authErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    void attempt('form', async () => {
      if (mode === 'entrar') return signIn(email, password)
      if (mode === 'recuperar') {
        await requestPasswordReset(email)
        return setSent('Si hay una cuenta con ese correo, recibirás un enlace. Ábrelo en este mismo navegador.')
      }
      if (await signUp(email, password))
        setSent('Te hemos enviado un correo para confirmar la cuenta. Si ya tenías una, inicia sesión.')
    })
  }

  const disabled = !isCloudConfigured || busy !== null

  return (
    <main className="enter mx-auto min-h-dvh max-w-lg px-6 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-10">
      <BackButton to={mode === 'recuperar' ? '/acceso' : account ? '/perfil' : '/'} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance">{COPY[mode].title}</h1>
      {account && isGuest(account) && mode !== 'recuperar' && (
        <p className="mt-2 text-pretty text-muted">Lo que ya has guardado en este dispositivo se añadirá a tu cuenta.</p>
      )}

      <div className="mt-6 space-y-4">
        {!isCloudConfigured && (
          <Notice>El acceso con cuenta aún no está configurado. Mientras tanto, puedes usar la app sin cuenta.</Notice>
        )}

        {mode !== 'recuperar' && (
          <>
            <Button
              variant="secondary"
              disabled={disabled}
              loading={busy === 'google'}
              onClick={() => attempt('google', signInWithGoogle)}
            >
              <GoogleLogo />
              Continuar con Google
            </Button>
            <div className="flex items-center gap-3 text-sm text-muted">
              <span className="h-px flex-1 bg-line" />o con tu correo
              <span className="h-px flex-1 bg-line" />
            </div>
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
          {mode !== 'recuperar' && (
            <Field
              label="Contraseña"
              type="password"
              name="password"
              autoComplete={mode === 'crear' ? 'new-password' : 'current-password'}
              minLength={mode === 'crear' ? 8 : undefined}
              hint={mode === 'crear' ? 'Mínimo 8 caracteres.' : undefined}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
          {error && <Notice tone="error">{error}</Notice>}
          {sent && <Notice>{sent}</Notice>}
          <Button type="submit" disabled={disabled} loading={busy === 'form'}>
            {COPY[mode].submit}
          </Button>
        </form>

        {mode === 'entrar' && (
          <Button variant="ghost" onClick={() => switchTo('recuperar')}>
            He olvidado mi contraseña
          </Button>
        )}
        {mode !== 'recuperar' && (
          <Button variant="ghost" onClick={() => switchTo(mode === 'crear' ? 'entrar' : 'crear')}>
            {mode === 'crear' ? 'Ya tengo cuenta' : 'Crear una cuenta'}
          </Button>
        )}
      </div>
    </main>
  )
}
