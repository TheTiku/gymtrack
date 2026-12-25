import type { Session } from '@supabase/supabase-js'
import { adoptGuestData, countPending, GUEST, wipeOwner } from '@/db/local'
import { setSyncOwner, startSyncTriggers, syncNow } from '@/db/sync'
import { deleteAllPhotos } from '@/features/body/photos'
import { refreshSubscription, unsubscribe } from '@/features/reminders/reminders'
import { createStore } from '@/lib/store'
import { AUTH_STORAGE_KEY, getSupabase, isCloudConfigured } from '@/lib/supabase'

/**
 * Quién usa la app se guarda aparte de la sesión de Supabase: así se puede abrir
 * sin conexión aunque el token haya caducado, y los datos siguen disponibles.
 */
interface Account {
  owner: string
  email: string | null
}

interface SessionState {
  account: Account | null
  /** La sesión de Supabase caducó o se revocó: se usa en local hasta volver a entrar. */
  expired: boolean
  /** Se ha abierto el enlace de "he olvidado mi contraseña". */
  recovering: boolean
  /** Error que devuelve un enlace de correo al volver a la app. */
  redirectError: string | null
}

const ACCOUNT_KEY = 'gymtrack-account'

function readAccount(): Account | null {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNT_KEY) ?? 'null') as Account | null
  } catch {
    return null
  }
}

export const sessionStore = createStore<SessionState>({
  account: readAccount(),
  expired: false,
  recovering: false,
  redirectError: null,
})

function setAccount(account: Account | null) {
  if (account) localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account))
  else localStorage.removeItem(ACCOUNT_KEY)
  sessionStore.set({ account, expired: false })
  setSyncOwner(account?.owner ?? null)
}

export const isGuest = (account: Account) => account.owner === GUEST
export const continueAsGuest = () => setAccount({ owner: GUEST, email: null })

let signingOut = false

let refreshed = false
async function refreshOnce() {
  if (refreshed) return
  refreshed = true
  await refreshSubscription().catch((error) => console.warn('Recordatorios:', error))
}

async function onSignedIn({ user }: Session) {
  if (signingOut) return
  const { account, expired } = sessionStore.get()
  // Supabase repite este aviso al volver a la pestaña.
  if (account?.owner === user.id && !expired) return refreshOnce()
  await adoptGuestData(user.id)
  setAccount({ owner: user.id, email: user.email ?? null })
}

export function startSession() {
  startSyncTriggers()
  if (!isCloudConfigured) return

  // Se lee antes de cargar Supabase, que limpia la URL.
  const params = new URLSearchParams(location.search)
  const failed = params.has('error')
  if (failed) {
    sessionStore.set({ redirectError: params.get('error_code') ?? 'unknown' })
    history.replaceState(null, '', location.pathname)
  }
  setSyncOwner(sessionStore.get().account?.owner ?? null)

  void getSupabase()
    .then((supabase) =>
      supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'PASSWORD_RECOVERY') sessionStore.set({ recovering: true })
        // Fuera del callback: Supabase mantiene un bloqueo mientras se ejecuta.
        if (session) setTimeout(() => void onSignedIn(session))
        else if (event === 'SIGNED_OUT' && !signingOut) {
          const { account } = sessionStore.get()
          if (account && !isGuest(account)) sessionStore.set({ expired: true })
        }
      }),
    )
    .catch((error) => console.warn('No se ha podido cargar Supabase:', error))
}

const redirectTo = () => location.origin + import.meta.env.BASE_URL

/** Devuelve true si falta confirmar el correo. */
export async function signUp(email: string, password: string): Promise<boolean> {
  const { data, error } = await (await getSupabase()).auth.signUp({
    email,
    password,
    options: { emailRedirectTo: redirectTo() },
  })
  if (error) throw error
  return !data.session
}

export async function signIn(email: string, password: string) {
  const { error } = await (await getSupabase()).auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function requestPasswordReset(email: string) {
  const { error } = await (await getSupabase()).auth.resetPasswordForEmail(email, { redirectTo: redirectTo() })
  if (error) throw error
}

export async function setNewPassword(password: string) {
  const { error } = await (await getSupabase()).auth.updateUser({ password })
  if (error) throw error
  sessionStore.set({ recovering: false })
}

/** Sin servidor, Supabase reintenta durante medio minuto: no se hace esperar tanto. */
const PATIENCE_MS = 5000
const settlesInTime = (work: Promise<unknown>) =>
  Promise.race([
    work.then(() => true, () => false),
    new Promise<boolean>((resolve) => setTimeout(resolve, PATIENCE_MS, false)),
  ])

/** Intenta subir lo pendiente y devuelve cuántos cambios se perderían al salir. */
export async function pendingBeforeSignOut(): Promise<number> {
  const { account } = sessionStore.get()
  if (!account) return 0
  await settlesInTime(syncNow())
  return countPending(account.owner)
}

/** Cierra la sesión y borra del dispositivo los datos de la cuenta. */
export async function signOut() {
  const { account } = sessionStore.get()
  if (!account || isGuest(account)) return
  signingOut = true
  setSyncOwner(null)
  const clean = await settlesInTime(
    (async () => {
      // Este dispositivo deja de recibir los recordatorios de la cuenta.
      await unsubscribe().catch((error) => console.warn('Recordatorios:', error))
      await syncNow() // espera a que termine una sincronización en curso
      const { error } = await (await getSupabase()).auth.signOut({ scope: 'local' })
      if (error) throw error
    })(),
  )
  // Sin conexión Supabase no borra su sesión: se elimina a mano.
  if (!clean) localStorage.removeItem(AUTH_STORAGE_KEY)
  await wipeOwner(account.owner)
  setAccount(null)
  signingOut = false
  // Recargar corta los reintentos que pudieran volver a guardar la sesión o los datos.
  if (!clean) location.reload()
}

/** Borra la cuenta y todos sus datos, aquí y en la nube. Si falla, no se ha borrado nada. */
export async function deleteAccount() {
  const { account } = sessionStore.get()
  if (!account || isGuest(account)) return
  const { owner } = account
  signingOut = true
  setSyncOwner(null)
  try {
    await syncNow() // espera a que termine una sincronización en curso
    const { error } = await (await getSupabase()).rpc('gymtrack_delete_account')
    if (error) throw error
  } catch (error) {
    signingOut = false
    setSyncOwner(owner)
    throw error
  }
  const clean = await settlesInTime(
    (async () => {
      await unsubscribe().catch((error) => console.warn('Recordatorios:', error))
      const { error } = await (await getSupabase()).auth.signOut({ scope: 'local' })
      if (error) throw error
    })(),
  )
  if (!clean) localStorage.removeItem(AUTH_STORAGE_KEY)
  await wipeOwner(owner)
  await deleteAllPhotos(owner)
  setAccount(null)
  signingOut = false
  if (!clean) location.reload()
}
