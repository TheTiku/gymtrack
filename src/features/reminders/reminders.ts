import { useAccount } from '@/app/account'
import { isCloudConfigured, getSupabase } from '@/lib/supabase'

/** Los envía Supabase: ver docs/recordatorios.md. */
export const areRemindersConfigured = isCloudConfigured

export interface Reminder {
  /** 1 = lunes … 7 = domingo. */
  days: number[]
  /** Hora local de cada dispositivo, HH:MM. */
  time: string
}
export const DEFAULT_REMINDER: Reminder = { days: [1, 3, 5], time: '18:00' }

export const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

export const useReminder = () => useAccount().profile.reminder ?? DEFAULT_REMINDER

/** "lunes, miércoles y viernes a las 18:00" */
export function describeReminder({ days, time }: Reminder) {
  if (days.length === 0) return 'Ningún día elegido'
  const names = days.toSorted((a, b) => a - b).map((d) => DAY_NAMES[d - 1]!.toLowerCase())
  const list = days.length === 7 ? 'todos los días' : new Intl.ListFormat('es').format(names)
  return `${list[0]!.toUpperCase()}${list.slice(1)}, a las ${time}`
}

export const canReceivePush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

const currentSubscription = async () =>
  canReceivePush() ? ((await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription()) ?? null) : null

export const isSubscribed = async () => Notification.permission === 'granted' && (await currentSubscription()) !== null

async function fetchPublicKey(): Promise<string> {
  const { data, error } = await (await getSupabase()).rpc('gymtrack_push_key')
  if (error) throw error
  if (!data) throw new Error('Los recordatorios no están configurados en Supabase')
  return data as string
}

async function register(endpoint: string) {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions()
  const { error } = await (await getSupabase())
    .from('push_subscriptions')
    .upsert({ endpoint, timezone: timeZone }, { onConflict: 'endpoint' })
  if (error) throw error
}

/** Devuelve false si no se da permiso para enviar avisos. */
export async function subscribe(): Promise<boolean> {
  // Lo primero: iOS solo muestra la pregunta como respuesta directa a un toque.
  if ((await Notification.requestPermission()) !== 'granted') return false
  const applicationServerKey = await fetchPublicKey()
  const { pushManager } = await navigator.serviceWorker.ready
  const subscription = await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })
  try {
    await register(subscription.endpoint)
  } catch (error) {
    await subscription.unsubscribe()
    throw error
  }
  return true
}

/** Primero en el dispositivo: aunque no haya conexión, deja de recibir avisos ya. */
export async function unsubscribe() {
  const subscription = await currentSubscription()
  if (!subscription) return
  await subscription.unsubscribe()
  // Si esto falla, el servidor borra la fila en el siguiente envío.
  await (await getSupabase()).from('push_subscriptions').delete().eq('endpoint', subscription.endpoint)
}

/** Al abrir la app: actualiza la zona horaria y repone el registro si se perdió. */
export async function refreshSubscription() {
  if (!areRemindersConfigured || !navigator.onLine || !canReceivePush()) return
  const subscription = await currentSubscription()
  if (subscription) await register(subscription.endpoint)
}
