import { useState, type FormEvent } from 'react'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { Notice } from '@/ui/Notice'
import { authErrorMessage } from './authErrors'
import { setNewPassword } from './session'

export function NewPasswordScreen() {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await setNewPassword(password)
    } catch (e) {
      setError(authErrorMessage(e))
      setBusy(false)
    }
  }

  return (
    <main className="enter mx-auto min-h-dvh max-w-lg px-6 pt-[calc(4rem+env(safe-area-inset-top))]">
      <h1 className="text-3xl font-bold tracking-tight">Elige una contraseña nueva</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field
          label="Contraseña nueva"
          type="password"
          autoComplete="new-password"
          minLength={8}
          hint="Mínimo 8 caracteres."
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" loading={busy}>
          Guardar contraseña
        </Button>
      </form>
    </main>
  )
}
