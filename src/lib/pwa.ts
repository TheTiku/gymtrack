import { createStore } from './store'

/** Aviso del navegador de que la app se puede instalar (solo Chromium). */
interface InstallPrompt extends Event {
  prompt(): Promise<void>
}

export const pwaStore = createStore<{ install: InstallPrompt | null; updateReady: boolean }>({
  install: null,
  updateReady: false,
})

export const isInstalled = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

/** Los iPad recientes se identifican como Mac. */
export const isIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

const UPDATE_CHECK_MS = 60 * 60_000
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
  const check = () => {
    if (reg.waiting && reg.active) pwaStore.set({ updateReady: true })
  }
  check()
  reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', check))

  let checkedAt = Date.now()
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - checkedAt < UPDATE_CHECK_MS) return
    checkedAt = Date.now()
    reg.update().catch(() => {}) // sin conexión: ya se mirará
  })
}

export const applyUpdate = () => registration?.waiting?.postMessage('actualizar')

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
