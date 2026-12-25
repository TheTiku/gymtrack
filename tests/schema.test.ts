import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, expect, it } from 'vitest'
import { COLLECTIONS } from '@/db/local'

// Ejecuta el SQL real en un Postgres embebido, imitando lo que Supabase ya trae.
const ANA = '00000000-0000-0000-0000-00000000000a'
const LUIS = '00000000-0000-0000-0000-00000000000b'
let pg: PGlite

async function as<T>(user: string | null, sql: string): Promise<T[]> {
  await pg.exec(`set role ${user ? 'authenticated' : 'anon'}; set request.jwt.claim.sub = '${user ?? ''}';`)
  try {
    return (await pg.query<T>(sql)).rows
  } finally {
    await pg.exec('reset role')
  }
}

const upsert = (user: string, name: string, at: string) => `
  insert into public.profiles (user_id, id, data, updated_at)
  values ('${user}', 'me', '{"name":"${name}"}', '${at}')
  on conflict (user_id, id) do update set data = excluded.data, updated_at = excluded.updated_at
  returning id`

beforeAll(async () => {
  pg = new PGlite()
  await pg.exec(`
    create role anon; create role authenticated;
    create schema auth; grant usage on schema auth, public to anon, authenticated;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    insert into auth.users values ('${ANA}'), ('${LUIS}');
    alter default privileges in schema public grant all on tables to anon, authenticated;
  `)
  const sql = readFileSync('supabase/schema.sql', 'utf8')
  await pg.exec(sql)
  await pg.exec(sql) // debe poder repetirse
}, 60_000)

it('crea todas las colecciones de la app con RLS', async () => {
  const rows = await pg.query<{ relname: string }>(
    `select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and relrowsecurity`,
  )
  expect(rows.rows.map((r) => r.relname).sort()).toEqual([...COLLECTIONS].sort())
})

it('cada usuario solo ve y escribe lo suyo', async () => {
  await as(ANA, upsert(ANA, 'Ana', '2026-01-01'))
  await as(LUIS, upsert(LUIS, 'Luis', '2026-01-01'))
  expect(await as(ANA, 'select user_id from public.profiles')).toEqual([{ user_id: ANA }])
  await expect(as(LUIS, upsert(ANA, 'Intruso', '2026-02-01'))).rejects.toThrow(/row-level security/)
  await as(LUIS, `update public.profiles set data = '{}', updated_at = now() where user_id = '${ANA}'`)
  expect(await as(ANA, `select data->>'name' as name from public.profiles`)).toEqual([{ name: 'Ana' }])
  await expect(as(LUIS, `update public.profiles set user_id = '${ANA}', id = 'x', updated_at = now()`)).rejects.toThrow()
})

it('sin sesión no hay acceso y nadie borra filas', async () => {
  await expect(as(null, 'select * from public.profiles')).rejects.toThrow(/permission denied/)
  await expect(as(ANA, 'delete from public.profiles')).rejects.toThrow(/permission denied/)
})

it('gana la edición más reciente y se corrigen los relojes adelantados', async () => {
  expect(await as(ANA, upsert(ANA, 'Nueva', '2026-03-01'))).toHaveLength(1)
  expect(await as(ANA, upsert(ANA, 'Vieja', '2026-02-01'))).toHaveLength(0)
  expect(await as(ANA, `select data->>'name' as name from public.profiles`)).toEqual([{ name: 'Nueva' }])
  await as(ANA, upsert(ANA, 'Futuro', '2999-01-01'))
  expect(await as(ANA, `select updated_at <= now() as ok from public.profiles`)).toEqual([{ ok: true }])
})

it('cada usuario solo puede borrar su propia cuenta, con todos sus datos', async () => {
  await as(LUIS, upsert(LUIS, 'Luis', '2026-04-01'))
  await expect(as(null, 'select public.gymtrack_delete_account()')).rejects.toThrow(/permission denied/)
  await as(ANA, 'select public.gymtrack_delete_account()')
  expect((await pg.query('select id from auth.users')).rows).toEqual([{ id: LUIS }])
  expect((await pg.query('select distinct user_id from public.profiles')).rows).toEqual([{ user_id: LUIS }])
})
