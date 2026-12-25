import 'fake-indexeddb/auto'
import { beforeEach, expect, it, vi } from 'vitest'
import {
  adoptGuestData, COLLECTIONS, countPending, db, getRecord, GUEST, readDraft, updateRecord, wipeOwner, writeDraft,
} from '@/db/local'
import { syncAll, type Remote, type RemoteRow } from '@/db/syncEngine'

const ME = 'user-1'

/** Servidor en memoria con las mismas reglas que el trigger de schema.sql. */
class FakeServer implements Remote {
  rows = new Map<string, RemoteRow>()
  clock = Date.parse('2026-01-01')
  onPush?: () => Promise<void>
  async pull(c: string, userId: string, since: string | null, offset: number, limit: number) {
    return [...this.rows.entries()]
      .filter(([k, r]) => k.startsWith(`${c}/`) && r.user_id === userId && (!since || r.server_updated_at! >= since))
      .map(([, r]) => r)
      .sort((a, b) => a.server_updated_at!.localeCompare(b.server_updated_at!) || a.id.localeCompare(b.id))
      .slice(offset, offset + limit)
  }
  async push(c: string, rows: RemoteRow[]) {
    await this.onPush?.()
    for (const row of rows) {
      const old = this.rows.get(`${c}/${row.id}`)
      if (old && row.updated_at <= old.updated_at) continue
      this.rows.set(`${c}/${row.id}`, { ...row, server_updated_at: new Date((this.clock += 1000)).toISOString() })
    }
  }
}

let server: FakeServer
beforeEach(async () => {
  vi.useRealTimers()
  server = new FakeServer()
  await Promise.all([...COLLECTIONS.map((c) => db.records(c).clear()), db.meta.clear()])
})

const save = (data: object, id = 'a', owner = ME) => updateRecord('workouts', owner, id, () => data)
const read = (id = 'a') => getRecord('workouts', ME, id)
const remoteEdit = (data: object, at: number, extra: Partial<RemoteRow> = {}) =>
  server.push('workouts', [
    { user_id: ME, id: 'a', data, updated_at: new Date(at).toISOString(), deleted: false, ...extra },
  ])

it('sube los cambios y deja de tenerlos pendientes', async () => {
  await save({ v: 1 })
  expect(await countPending(ME)).toBe(1)
  await syncAll(server, ME)
  expect(await countPending(ME)).toBe(0)
  expect(server.rows.get('workouts/a')?.data).toEqual({ v: 1 })
})

it('en un conflicto gana la edición más reciente, en ambos sentidos', async () => {
  await save({ v: 'local' })
  await remoteEdit({ v: 'remoto antiguo' }, Date.now() - 60_000)
  await syncAll(server, ME)
  expect(server.rows.get('workouts/a')?.data).toEqual({ v: 'local' })

  await save({ v: 'local 2' })
  await remoteEdit({ v: 'remoto nuevo' }, Date.now() + 60_000)
  await syncAll(server, ME)
  expect(await read()).toEqual({ v: 'remoto nuevo' })
  expect(await countPending(ME)).toBe(0)
})

it('una edición hecha durante la subida no se pierde', async () => {
  await save({ v: 1 })
  server.onPush = async () => {
    server.onPush = undefined
    await save({ v: 2 })
  }
  await syncAll(server, ME)
  expect(await countPending(ME)).toBe(1)
  await syncAll(server, ME)
  expect(server.rows.get('workouts/a')?.data).toEqual({ v: 2 })
})

it('si falla la red, los cambios siguen pendientes', async () => {
  await save({ v: 1 })
  server.onPush = async () => Promise.reject(new Error('red'))
  await expect(syncAll(server, ME)).rejects.toThrow('red')
  expect(await read()).toEqual({ v: 1 })
  expect(await countPending(ME)).toBe(1)
})

it('con el reloj atrasado, editar sigue ganando a la versión anterior', async () => {
  await remoteEdit({ v: 'remoto' }, Date.now() + 3_600_000)
  await syncAll(server, ME)
  await save({ v: 'mía' })
  await syncAll(server, ME)
  expect(server.rows.get('workouts/a')?.data).toEqual({ v: 'mía' })
})

it('recibe borrados y descarga más de una página', async () => {
  for (let i = 0; i < 620; i++) await remoteEdit({ i }, 1000, { id: `w${i}`, deleted: i === 0 })
  await syncAll(server, ME)
  expect(await db.records('workouts').count()).toBe(620)
  expect(await read('w0')).toBeUndefined()
  expect(await read('w619')).toEqual({ i: 619 })
})

it('los datos sin cuenta pasan a la cuenta; un perfil ya existente en la nube prevalece', async () => {
  await save({ v: 'invitado' }, 'a', GUEST)
  await updateRecord('profiles', GUEST, 'me', () => ({ name: 'Invitado' }))
  await server.push('profiles', [
    { user_id: ME, id: 'me', data: { name: 'Nube' }, updated_at: '2020-01-01T00:00:00.000Z', deleted: false },
  ])
  await adoptGuestData(ME)
  await syncAll(server, ME)
  expect(await getRecord('profiles', ME, 'me')).toEqual({ name: 'Nube' })
  expect(server.rows.get('workouts/a')?.data).toEqual({ v: 'invitado' })
  expect(await getRecord('workouts', GUEST, 'a')).toBeUndefined()
})

it('en una cuenta nueva se sube el perfil creado sin cuenta', async () => {
  await updateRecord('profiles', GUEST, 'me', () => ({ name: 'Invitado' }))
  await adoptGuestData(ME)
  await syncAll(server, ME)
  expect(server.rows.get('profiles/me')?.data).toEqual({ name: 'Invitado' })
})

it('al cerrar sesión solo se borra lo de ese usuario', async () => {
  await save({ v: 1 })
  await save({ v: 2 }, 'b', 'otro')
  await wipeOwner(ME)
  expect(await read()).toBeUndefined()
  expect(await getRecord('workouts', 'otro', 'b')).toEqual({ v: 2 })
})

it('el entreno en curso pasa a la cuenta y se borra al cerrar sesión', async () => {
  await writeDraft(GUEST, { id: 'x' })
  await adoptGuestData(ME)
  expect(await readDraft(ME)).toEqual({ id: 'x' })
  expect(await readDraft(GUEST)).toBeNull()
  await wipeOwner(ME)
  expect(await readDraft(ME)).toBeNull()
})

it('las fotos pasan a la cuenta y siguen en el dispositivo al cerrar sesión', async () => {
  const photo = { id: 'foto', owner: GUEST, date: '2026-01-01', image: new ArrayBuffer(4) }
  await db.photos.put(photo)
  await adoptGuestData(ME)
  await wipeOwner(ME)
  expect(await db.photos.toArray()).toMatchObject([{ id: 'foto', owner: ME }])
  await db.photos.clear()
})
