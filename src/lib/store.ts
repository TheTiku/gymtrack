import { useSyncExternalStore } from 'react'

/** Estado global mínimo, legible desde React y desde código sin componentes. */
export function createStore<T extends object>(initial: T) {
  let state = initial
  const listeners = new Set<() => void>()
  const get = () => state
  return {
    get,
    set(patch: Partial<T>) {
      state = { ...state, ...patch }
      listeners.forEach((fn) => fn())
    },
    use: () =>
      useSyncExternalStore((fn) => {
        listeners.add(fn)
        return () => listeners.delete(fn)
      }, get),
  }
}
