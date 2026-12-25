import { useState } from 'react'
import { deleteAccount } from '@/features/auth/session'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { Notice } from '@/ui/Notice'
import { Sheet } from '@/ui/Sheet'

const WORD = 'BORRAR'

export function DeleteAccount() {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await deleteAccount()
    } catch (e) {
      console.warn('Borrar cuenta:', e)
      setError('No se ha podido borrar la cuenta. Comprueba la conexión e inténtalo otra vez. Tus datos siguen como estaban.')
      setBusy(false)
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        className="text-danger!"
        onClick={() => {
          setTyped('')
          setError('')
          setOpen(true)
        }}
      >
        Borrar cuenta
      </Button>
      <Sheet open={open} title="¿Borrar tu cuenta?" onClose={() => !busy && setOpen(false)}>
        <div className="space-y-5">
          <p className="text-pretty">
            Se borrarán para siempre tu cuenta y todos tus datos: entrenos, rutinas, medidas, metas y comidas, en la nube y en este
            dispositivo, con tus fotos de progreso. No se puede deshacer.
          </p>
          <p className="text-pretty text-muted">Si quieres conservar algo, guarda antes una copia en «Tus datos».</p>
          <Field
            label={`Escribe ${WORD} para confirmar`}
            autoComplete="off"
            autoCapitalize="characters"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
          {error && <Notice tone="error">{error}</Notice>}
          <div className="space-y-3">
            <Button variant="danger" loading={busy} disabled={typed.trim().toUpperCase() !== WORD} onClick={() => void confirm()}>
              Borrar cuenta para siempre
            </Button>
            <Button variant="secondary" disabled={busy} onClick={() => setOpen(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      </Sheet>
    </>
  )
}
