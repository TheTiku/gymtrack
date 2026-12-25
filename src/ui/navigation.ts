import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom'

/** Vuelve a la pantalla de la que se vino. Si la app se abrió directamente en esta, va a `fallback`. */
export function useGoBack(fallback: string) {
  const navigate = useNavigate()
  // El router numera las pantallas abiertas: la primera es la 0 y no tiene a dónde volver dentro de la app.
  return () => ((window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate(fallback, { replace: true }))
}

/** Al entrar en la cuenta se empieza en Inicio y el botón atrás no vuelve a la bienvenida ni a las preguntas. */
export function FreshStart({ signedIn }: { signedIn: boolean }) {
  const navigate = useNavigate()
  const before = useRef(signedIn)
  useEffect(() => {
    const entered = signedIn && !before.current
    before.current = signedIn
    const opened = window.history.state?.idx ?? 0
    if (!entered || opened === 0) return
    window.addEventListener('popstate', () => navigate('/', { replace: true }), { once: true })
    window.history.go(-opened)
  }, [signedIn])
  return null
}

const FRAMES = 60

/** Cada pantalla nueva empieza arriba; al volver a una, se queda a la altura en la que estaba. */
export function ScrollPosition() {
  const { key, pathname } = useLocation()
  const returning = useNavigationType() === 'POP'
  const positions = useRef(new Map<string, number>()).current
  const shown = useRef<string>(undefined)

  useEffect(() => {
    // El navegador la recolocaría por su cuenta, antes de que la pantalla tenga su contenido.
    window.history.scrollRestoration = 'manual'
  }, [])

  useLayoutEffect(() => {
    const target = returning ? (positions.get(key) ?? 0) : 0
    const samePage = shown.current === pathname
    shown.current = pathname
    const remember = () => positions.set(key, window.scrollY)
    window.addEventListener('scroll', remember, { passive: true })

    let frame = 0
    let left = FRAMES
    // Los datos llegan un momento después: se insiste hasta que la pantalla es lo bastante alta.
    const move = () => {
      window.scrollTo(0, target)
      if (Math.abs(window.scrollY - target) > 1 && left-- > 0) frame = requestAnimationFrame(move)
    }
    const stop = () => cancelAnimationFrame(frame)
    // Cambiar de pestaña dentro de la misma pantalla no la mueve.
    if (returning || !samePage) move()
    window.addEventListener('pointerdown', stop)
    window.addEventListener('wheel', stop, { passive: true })
    return () => {
      stop()
      window.removeEventListener('scroll', remember)
      window.removeEventListener('pointerdown', stop)
      window.removeEventListener('wheel', stop)
    }
  }, [key])
  return null
}
