import { createStore } from './store'

/** Aviso del navegador de que la app se puede instalar (solo Chromium). */
interface InstallPrompt extends Event {
  prompt(): Promise<void>
}

interface PwaState {
  install: InstallPrompt | null
  /** Hay una versión nueva descargada. */
  updateReady: boolean
  /** Además, se ha visto al entrar: se pide actualizar a pantalla completa. */
  updateGate: boolean
}

export const pwaStore = createStore<PwaState>({
  install: null,
  updateReady: false,
  updateGate: false,
})

export const isInstalled = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

/** Los iPad recientes se identifican como Mac. */
export const isIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

/** Volver después de este rato cuenta como entrar de nuevo en la app. */
const AWAY_MS = 5 * 60_000
const FAILED_KEY = 'gymtrack-update-failed'
let registration: ServiceWorkerRegistration | undefined

export function startPwa() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault() // se ofrece desde Perfil, sin interrumpir
    pwaStore.set({ install: event as InstallPrompt })
  })
  window.addEventListener('appinstalled', () => pwaStore.set({ install: null }))
  // Evita que el navegador borre los datos si falta espacio.
  if (isInstalled()) void navigator.storage?.persist?.()

  if ('serviceWorker' in navigator)
    registerServiceWorker().catch((error) => console.warn('Sin service worker:', error))
}

async function registerServiceWorker() {
  // La primera vez toma el control sin recargar; después, un cambio significa versión nueva.
  let controlled = navigator.serviceWorker.controller !== null
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled) location.reload()
    controlled = true
  })

  const reg = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' })
  registration = reg
  // Si actualizar falló, no se bloquea la entrada otra vez: queda el aviso pequeño.
  let entering = sessionStorage.getItem(FAILED_KEY) === null
  sessionStorage.removeItem(FAILED_KEY)
  const check = () => {
    if (reg.waiting && reg.active) pwaStore.set({ updateReady: true, updateGate: pwaStore.get().updateGate || entering })
  }
  // En cuanto se toca algo ya no se está entrando, y no se debe interrumpir.
  for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, () => void (entering = false), true)
  check()
  reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', check))

  let hiddenAt = Date.now()
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return void (hiddenAt = Date.now())
    if (Date.now() - hiddenAt < AWAY_MS) return
    entering = true
    check()
    reg.update().catch(() => {}) // sin conexión: ya se mirará
  })
}

/** La página se recarga sola cuando la versión nueva toma el control. */
export function applyUpdate() {
  // Otra pestaña puede haberla aplicado ya.
  if (!registration?.waiting) return location.reload()
  registration.waiting.postMessage('actualizar')
  setTimeout(() => {
    sessionStorage.setItem(FAILED_KEY, '1')
    location.reload()
  }, 10_000)
}

/** Guarda las ilustraciones para verlas sin conexión, salvo con el ahorro de datos activado. */
export async function saveImagesForOffline() {
  const { connection } = navigator as { connection?: { saveData?: boolean } }
  if (!('serviceWorker' in navigator) || connection?.saveData) return
  const { active } = await navigator.serviceWorker.ready
  active?.postMessage('guardar-imagenes')
}

export async function install() {
  const { install } = pwaStore.get()
  // Cada aviso sirve una sola vez.
  pwaStore.set({ install: null })
  await install?.prompt()
}
