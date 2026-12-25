import { useEffect } from 'react'

/** Impide que la pantalla se apague mientras el componente está a la vista. Donde no se puede, no hace nada. */
export function useWakeLock() {
  useEffect(() => {
    if (!navigator.wakeLock) return
    let lock: WakeLockSentinel | undefined
    let closed = false
    const request = async () => {
      if (document.visibilityState !== 'visible' || (lock && !lock.released)) return
      try {
        const granted = await navigator.wakeLock.request('screen')
        if (closed) await granted.release()
        else lock = granted
      } catch {
        // El sistema lo rechaza, por ejemplo, con poca batería.
      }
    }
    void request()
    // El sistema lo quita al salir de la app: se pide otra vez al volver.
    document.addEventListener('visibilitychange', request)
    return () => {
      closed = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    }
  }, [])
}
