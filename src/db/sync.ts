import { getSupabase, isCloudConfigured } from '@/lib/supabase'
import { createStore } from '@/lib/store'
import { GUEST, onLocalWrite } from './local'
import { syncAll, type Remote, type RemoteRow } from './syncEngine'

export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'error'
export const syncStore = createStore<{ status: SyncStatus }>({ status: 'idle' })

const supabaseRemote: Remote = {
  async pull(collection, userId, since, offset, limit) {
    const supabase = await getSupabase()
    let query = supabase
      .from(collection)
      .select('user_id,id,data,updated_at,deleted,server_updated_at')
      .eq('user_id', userId)
    if (since) query = query.gte('server_updated_at', since)
    const { data, error } = await query
      .order('server_updated_at')
      .order('id')
      .range(offset, offset + limit - 1)
    if (error) throw error
    return data as RemoteRow[]
  },
  async push(collection, rows) {
    const supabase = await getSupabase()
    const { error } = await supabase.from(collection).upsert(rows, { onConflict: 'user_id,id' })
    if (error) throw error
  },
}

let owner: string | null = null
let running: Promise<void> | null = null
let again = false
let timer: ReturnType<typeof setTimeout> | undefined

async function run() {
  do {
    again = false
    const current = owner
    if (!current) return
    if (!navigator.onLine) return syncStore.set({ status: 'offline' })
    syncStore.set({ status: 'syncing' })
    try {
      const { data } = await (await getSupabase()).auth.getSession()
      // Sin sesión válida no se intenta nada: los datos siguen a salvo en local.
      if (data.session?.user.id !== current) throw new Error('Sin sesión')
      await syncAll(supabaseRemote, current)
      syncStore.set({ status: 'idle' })
    } catch (error) {
      console.warn('Sincronización pendiente:', error)
      syncStore.set({ status: navigator.onLine ? 'error' : 'offline' })
    }
  } while (again)
}

/** Sincroniza ahora. Si ya hay una en marcha, repite al terminar. */
export function syncNow(): Promise<void> {
  if (running) {
    again = true
    return running
  }
  running = run().finally(() => (running = null))
  return running
}

/** Indica de quién son los datos que se sincronizan (null o invitado: nada). */
export function setSyncOwner(next: string | null) {
  owner = next === GUEST || !isCloudConfigured ? null : next
  clearTimeout(timer)
  if (owner) void syncNow()
}

export function startSyncTriggers() {
  onLocalWrite(() => {
    clearTimeout(timer)
    timer = setTimeout(syncNow, 1500)
  })
  window.addEventListener('online', () => void syncNow())
  window.addEventListener('offline', () => owner && syncStore.set({ status: 'offline' }))
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void syncNow()
  })
}
