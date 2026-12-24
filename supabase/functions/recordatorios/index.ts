// Función de Supabase (Deno). La base de datos la llama cuando hay recordatorios que enviar.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { isPushService, sendPush } from './webpush.ts'

const secret = (name: string) => {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`Falta el secreto ${name}`)
  return value
}

/** Supabase la pone sola: en los proyectos nuevos, como un JSON de claves. */
function adminKey(): string {
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS')
  return (keys && JSON.parse(keys).default) || secret('SUPABASE_SERVICE_ROLE_KEY')
}

async function digest(text: string) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
}
/** Compara en tiempo constante. */
async function isAuthorized(request: Request) {
  const [a, b] = await Promise.all([digest(request.headers.get('x-cron-secret') ?? ''), digest(secret('CRON_SECRET'))])
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0
}

Deno.serve(async (request) => {
  if (!(await isAuthorized(request))) return new Response('No autorizado', { status: 401 })

  const privateKey = JSON.parse(secret('VAPID_PRIVATE_KEY')) as JsonWebKey
  const subject = secret('VAPID_SUBJECT')
  const supabase = createClient(secret('SUPABASE_URL'), adminKey(), { auth: { persistSession: false } })

  const { data, error } = await supabase.rpc('gymtrack_claim_reminders')
  if (error) {
    console.error('No se han podido leer los recordatorios:', error.message)
    return new Response('Error', { status: 500 })
  }

  const endpoints = data as string[]
  const gone: string[] = []
  let sent = 0
  for (let i = 0; i < endpoints.length; i += 20)
    await Promise.all(
      endpoints.slice(i, i + 20).map(async (endpoint) => {
        if (!isPushService(endpoint)) return void gone.push(endpoint)
        try {
          const status = await sendPush(endpoint, privateKey, subject)
          if (status === 404 || status === 410) gone.push(endpoint)
          else if (status >= 400) console.error('Aviso rechazado:', new URL(endpoint).hostname, status)
          else sent++
        } catch (e) {
          console.error('Aviso no enviado:', new URL(endpoint).hostname, String(e))
        }
      }),
    )
  if (gone.length) await supabase.from('push_subscriptions').delete().in('endpoint', gone)
  return Response.json({ sent, removed: gone.length })
})
