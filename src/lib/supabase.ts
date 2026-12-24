import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isCloudConfigured = Boolean(url && anonKey)
export const AUTH_STORAGE_KEY = 'gymtrack-auth'

let client: Promise<SupabaseClient> | undefined

/** Se carga aparte para no retrasar el arranque de la app. */
export function getSupabase(): Promise<SupabaseClient> {
  if (!url || !anonKey) return Promise.reject(new Error('Supabase no está configurado'))
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, anonKey, { auth: { flowType: 'pkce', storageKey: AUTH_STORAGE_KEY } }),
  )
  return client
}
