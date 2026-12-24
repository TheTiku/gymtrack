import { Component, type ReactNode } from 'react'
import { Button } from './Button'

/** Evita la pantalla en blanco si algo falla. Los datos están a salvo en la base local. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="mx-auto grid min-h-dvh w-full max-w-lg content-center px-5">
        <h1 className="text-2xl font-bold tracking-tight">Algo ha fallado</h1>
        <p className="mt-2 mb-6 text-pretty text-muted">Tus datos siguen guardados en este dispositivo. Vuelve a abrir la app.</p>
        <Button
          onClick={() => {
            location.hash = '#/'
            location.reload()
          }}
        >
          Volver a abrir
        </Button>
      </main>
    )
  }
}
