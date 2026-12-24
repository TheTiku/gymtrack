import { useEffect, useState, type ReactNode } from 'react'
import { useDraft } from '@/features/workout/session'
import { applyUpdate, pwaStore } from '@/lib/pwa'
import { Button } from '@/ui/Button'

/** Al entrar en la app con una versión nueva lista, solo se ve esto. Nunca corta un entreno en curso. */
export function UpdateGate({ children }: { children: ReactNode }) {
  const { updateGate } = pwaStore.use()
  const training = useDraft() !== null
  // Que tampoco aparezca de golpe al terminar el entreno: queda el aviso pequeño.
  useEffect(() => {
    if (updateGate && training) pwaStore.set({ updateGate: false })
  }, [updateGate, training])
  return updateGate && !training ? <UpdateScreen /> : children
}

function UpdateScreen() {
  const [busy, setBusy] = useState(false)
  return (
    <main className="enter mx-auto flex min-h-dvh max-w-lg flex-col px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="my-auto py-10 text-center">
        <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="mx-auto size-24" />
        <h1 className="mt-8 text-4xl font-extrabold tracking-tight text-balance">Hay una versión nueva</h1>
        <p className="mx-auto mt-4 max-w-[30ch] text-lg text-pretty text-muted">
          Actualiza GymTrack para seguir. Tarda unos segundos y tus datos no cambian.
        </p>
      </div>
      <Button
        className="min-h-14 text-lg"
        loading={busy}
        onClick={() => {
          setBusy(true)
          applyUpdate()
        }}
      >
        {busy ? 'Actualizando' : 'Actualizar'}
      </Button>
    </main>
  )
}
