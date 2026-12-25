import { Component, type ReactNode } from 'react'
import { applyUpdate } from '@/lib/pwa'
import { Button } from '@/ui/Button'

/** Si una pantalla falla, explica qué hacer en lugar de quedarse en blanco. */
export class ErrorScreen extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError = () => ({ failed: true })

  componentDidCatch(error: unknown) {
    console.error('Fallo al mostrar la pantalla:', error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-5 py-12" role="alert">
        <h1 className="text-2xl font-bold tracking-tight">Algo ha fallado</h1>
        <p className="mt-2 mb-6 text-pretty text-muted">
          Tus datos siguen guardados. Vuelve a abrir la app para continuar; si se repite, comprueba que tienes conexión.
        </p>
        <Button
          onClick={() => {
            // Se vuelve al inicio: la pantalla que ha fallado podría fallar otra vez.
            window.location.hash = '#/'
            applyUpdate() // instala el arreglo si ya está descargado; si no, recarga
          }}
        >
          Volver a abrir
        </Button>
      </main>
    )
  }
}
