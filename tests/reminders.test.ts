import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { describeReminder } from '@/features/reminders/reminders'
import { createKeys, isPushService, publicKeyOf, vapidHeader } from '../supabase/functions/recordatorios/webpush'

const ANA = '00000000-0000-0000-0000-00000000000a'
const LUIS = '00000000-0000-0000-0000-00000000000b'
let pg: PGlite

async function as(user: string | null, sql: string) {
  await pg.exec(`set role ${user ? 'authenticated' : 'anon'}; set request.jwt.claim.sub = '${user ?? ''}';`)
  try {
    return (await pg.query(sql)).rows
  } finally {
    await pg.exec('reset role')
  }
}
const subscribe = (user: string, endpoint: string, timezone = 'Europe/Madrid') =>
  as(user, `insert into public.push_subscriptions (endpoint, timezone) values ('https://${endpoint}', '${timezone}')
            on conflict (endpoint) do update set endpoint = excluded.endpoint, timezone = excluded.timezone`)
const profile = (user: string, reminder: unknown) =>
  pg.exec(`insert into public.profiles (user_id, id, data) values ('${user}', 'me', '${JSON.stringify({ reminder })}')`)
// Con el mismo papel que la función de Supabase, para comprobar también sus permisos.
const claim = async (at: string) => {
  await pg.exec('set role service_role')
  try {
    return (await pg.query<{ e: string }>(`select * from public.gymtrack_claim_reminders('${at}') as e order by 1`)).rows.map((r) => r.e)
  } finally {
    await pg.exec('reset role')
  }
}

beforeAll(async () => {
  pg = new PGlite()
  await pg.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; grant usage on schema auth, public to anon, authenticated, service_role;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    insert into auth.users values ('${ANA}'), ('${LUIS}');
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `)
  await pg.exec(readFileSync('supabase/schema.sql', 'utf8'))
  const sql = readFileSync('supabase/reminders.sql', 'utf8')
  await pg.exec(sql)
  await pg.exec(sql)
}, 60_000)
beforeEach(() => pg.exec('truncate public.push_subscriptions, public.profiles'))

describe('a quién toca avisar', () => {
  // 2026-12-23 es miércoles; Madrid va una hora por delante de UTC.
  it('avisa una vez, el día y a la hora elegidos en la zona de cada dispositivo', async () => {
    await profile(ANA, { days: [3], time: '18:00' })
    await subscribe(ANA, 'madrid')
    await subscribe(ANA, 'canarias', 'Atlantic/Canary')
    expect(await claim('2026-12-23T16:59Z')).toEqual([])
    expect(await claim('2026-12-23T17:00Z')).toEqual(['https://madrid'])
    expect(await claim('2026-12-23T17:01Z')).toEqual([])
    expect(await claim('2026-12-23T18:00Z')).toEqual(['https://canarias'])
    expect(await claim('2026-12-24T17:00Z')).toEqual([])
    expect(await claim('2026-12-30T17:00Z')).toEqual(['https://madrid'])
  })

  it('tolera un retraso corto, no uno largo', async () => {
    await profile(ANA, { days: [3], time: '18:00' })
    await subscribe(ANA, 'a')
    expect(await claim('2026-12-23T17:30Z')).toEqual([])
    expect(await claim('2026-12-23T17:29Z')).toEqual(['https://a'])
  })

  it('funciona al filo de la medianoche', async () => {
    await profile(ANA, { days: [3, 4], time: '00:00' })
    await subscribe(ANA, 'a')
    expect(await claim('2026-12-22T23:00Z')).toEqual(['https://a'])
    expect(await claim('2026-12-23T22:59Z')).toEqual([])
    expect(await claim('2026-12-23T23:05Z')).toEqual(['https://a'])
  })

  it('un perfil mal formado no afecta a los demás', async () => {
    await profile(LUIS, { days: 'x', time: { a: 1 } })
    await subscribe(LUIS, 'luis')
    await profile(ANA, { days: [3], time: '18:00' })
    await subscribe(ANA, 'ana')
    expect(await claim('2026-12-23T17:00Z')).toEqual(['https://ana'])
    await expect(subscribe(LUIS, 'otra', 'Marte/Olimpo')).rejects.toThrow(/time zone/)
  })
})

it('cada usuario solo ve y cambia sus dispositivos, y nadie lanza los avisos', async () => {
  await subscribe(ANA, 'ana')
  expect(await as(LUIS, 'select * from public.push_subscriptions')).toEqual([])
  await expect(subscribe(LUIS, 'ana')).rejects.toThrow(/row-level security/)
  await as(LUIS, 'delete from public.push_subscriptions')
  expect(await as(ANA, 'select endpoint from public.push_subscriptions')).toHaveLength(1)
  await expect(as(ANA, `insert into public.push_subscriptions (endpoint, timezone, user_id) values ('https://x', 'UTC', '${LUIS}')`)).rejects.toThrow(/permission denied/)
  await expect(as(null, 'select * from public.push_subscriptions')).rejects.toThrow(/permission denied/)
  for (const fn of ['due', 'claim'])
    await expect(as(ANA, `select * from public.gymtrack_${fn}_reminders()`)).rejects.toThrow(/permission denied/)
})

it('las claves de los avisos solo las lee el servidor; la app, solo la pública', async () => {
  const config = () => pg.query<{ cron_secret: string }>('select * from public.gymtrack_push_config').then((r) => r.rows)
  const [before] = await config()
  expect(before!.cron_secret.length).toBeGreaterThan(60)
  await pg.exec(readFileSync('supabase/reminders.sql', 'utf8')) // repetirlo no las cambia
  expect(await config()).toEqual([before])
  await pg.exec("set role service_role; update public.gymtrack_push_config set private_key = '{}', public_key = 'P' where private_key is null; reset role")
  expect(await as(ANA, 'select public.gymtrack_push_key() as k')).toEqual([{ k: 'P' }])
  await expect(as(null, 'select public.gymtrack_push_key()')).rejects.toThrow(/permission denied/)
  for (const user of [ANA, null])
    await expect(as(user, 'select * from public.gymtrack_push_config')).rejects.toThrow(/permission denied/)
})

it('solo se envía a los servicios de avisos de los navegadores', () => {
  for (const ok of ['https://fcm.googleapis.com/fcm/send/abc', 'https://web.push.apple.com/abc', 'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://db5p.notify.windows.com/w/?token=x'])
    expect(isPushService(ok), ok).toBe(true)
  for (const bad of ['http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.malo.com/x', 'https://malopush.apple.com/x', 'https://127.0.0.1/', 'https://fcm.googleapis.com:8080/x', 'https://a@malo.com/fcm.googleapis.com', 'x'])
    expect(isPushService(bad), bad).toBe(false)
})

it('la firma VAPID es válida para la clave pública que usa el navegador', async () => {
  const { private_key: jwk, public_key } = await createKeys()
  const now = Date.parse('2026-12-24')
  const header = await vapidHeader('https://fcm.googleapis.com/fcm/send/abc', jwk, 'mailto:a@example.com', now)
  const [, token, k] = /^vapid t=([\w.-]+), k=([\w-]+)$/.exec(header)!
  expect(k).toBe(public_key)
  expect(k).toBe(publicKeyOf(jwk))
  const raw = Buffer.from(k!, 'base64url')
  expect(raw).toHaveLength(65)
  const publicKey = await crypto.subtle.importKey('raw', raw, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
  const [head, claims, signature] = token!.split('.')
  expect(JSON.parse(Buffer.from(claims!, 'base64url').toString())).toEqual({
    aud: 'https://fcm.googleapis.com',
    exp: now / 1000 + 43200,
    sub: 'mailto:a@example.com',
  })
  const valid = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, publicKey, Buffer.from(signature!, 'base64url'), Buffer.from(`${head}.${claims}`))
  expect(valid).toBe(true)
})

it('describe el recordatorio', () => {
  expect(describeReminder({ days: [5, 1, 3], time: '18:00' })).toBe('Lunes, miércoles y viernes, a las 18:00')
  expect(describeReminder({ days: [1, 2, 3, 4, 5, 6, 7], time: '07:30' })).toBe('Todos los días, a las 07:30')
})
