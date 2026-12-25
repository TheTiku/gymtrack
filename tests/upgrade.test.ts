import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { expect, it } from 'vitest'
import { COLLECTIONS, db, getRecord, updateRecord } from '@/db/local'

it('al actualizar la app se conservan los datos de la versión anterior', async () => {
  const old = new Dexie('gymtrack')
  const collections = COLLECTIONS.filter((c) => c !== 'food_logs')
  old.version(1).stores({ meta: 'key', ...Object.fromEntries(collections.map((c) => [c, '[owner+id], owner, [owner+dirty]'])) })
  await old.table('profiles').put({ owner: 'ana', id: 'me', data: { name: 'Ana' }, updatedAt: 1, deleted: 0, dirty: 0 })
  old.close()

  expect(await getRecord('profiles', 'ana', 'me')).toEqual({ name: 'Ana' })
  await updateRecord('food_logs', 'ana', '2026-01-01', () => ({ items: [] }))
  expect(await db.photos.count()).toBe(0)
})
