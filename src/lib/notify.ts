export const canAskNotifications = () => 'Notification' in window && Notification.permission === 'default'

/** Aviso del sistema. No hace nada si no hay permiso. */
export async function notify(title: string, body: string, tag: string) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  try {
    const registration = await navigator.serviceWorker?.getRegistration()
    const options = { body, tag, icon: `${import.meta.env.BASE_URL}icons/icon-192.png`, badge: `${import.meta.env.BASE_URL}icons/badge-96.png`, vibrate: [200, 100, 200] }
    if (registration) await registration.showNotification(title, options)
    else new Notification(title, options)
  } catch (error) {
    console.warn('No se ha podido mostrar el aviso:', error)
  }
}

/** iPhone no permite vibrar desde la web: allí no hace nada. */
export const vibrate = (pattern: number | number[]) => void navigator.vibrate?.(pattern)
