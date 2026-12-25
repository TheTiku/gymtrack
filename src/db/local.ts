import Dexie, { type Table } from 'dexie'

/** Colecciones sincronizadas. Cada una tiene su tabla en supabase/schema.sql. */
export const COLLECTIONS = [
  'profiles',
  'workouts',
  'routines',
  'body_entries',
  'goals',
  'meal_plans',
  'food_logs',
] as const
export type Collection = (typeof COLLECTIONS)[number]

/** Dueño de los datos cuando se usa la app sin cuenta. */
export const GUEST = 'local'
export const PROFILE_ID = 'me'

export interface LocalRecord<T = unknown> {
  owner: string
  id: string
  data: T
  /** Momento de la última edición (ms). Decide quién gana un conflicto. */
  updatedAt: number
  deleted: 0 | 1
  /** 1 = hay cambios que aún no se han subido. */
  dirty: 0 | 1
}

interface Meta {
  key: string
  value: string
}

/** Foto de progreso. Vive solo en este dispositivo: no se sincroniza ni va en las copias. */
export interface LocalPhoto {
  id: string
  owner: string
  /** YYYY-MM-DD */
  date: string
  /** JPEG. Como bytes, porque Safari ha perdido imágenes guardadas como Blob. */
  image: ArrayBuffer
}

type RecordTable = Table<LocalRecord, [string, string]>

const RECORD_INDEXES = '[owner+id], owner, [owner+dirty]'

class GymTrackDB extends Dexie {
  meta!: Table<Meta, string>
  photos!: Table<LocalPhoto, string>

  constructor() {
    super('gymtrack')
    this.version(1).stores({
      meta: 'key',
      ...Object.fromEntries(COLLECTIONS.filter((c) => c !== 'food_logs').map((c) => [c, RECORD_INDEXES])),
    })
    this.version(2).stores({ food_logs: RECORD_INDEXES, photos: 'id, owner' })
  }

  records(collection: Collection): RecordTable {
    return this.table(collection)
  }
}

export const db = new GymTrackDB()

const writeListeners = new Set<() => void>()
/** Avisa tras cada edición local, para programar la sincronización. */
export function onLocalWrite(fn: () => void) {
  writeListeners.add(fn)
  return () => void writeListeners.delete(fn)
}

/** Siempre posterior a la versión anterior, aunque el reloj del móvil vaya atrasado. */
const nextTimestamp = (previous?: LocalRecord) => Math.max(Date.now(), (previous?.updatedAt ?? 0) + 1)

export async function getRecord<T>(collection: Collection, owner: string, id: string): Promise<T | undefined> {
  const record = await db.records(collection).get([owner, id])
  return record && !record.deleted ? (record.data as T) : undefined
}

/** Lee, modifica y guarda en una sola transacción, para no perder ediciones simultáneas. */
export async function updateRecord<T>(
  collection: Collection,
  owner: string,
  id: string,
  change: (current: T | undefined) => T,
) {
  const table = db.records(collection)
  await db.transaction('rw', table, async () => {
    const previous = await table.get([owner, id])
    const current = previous && !previous.deleted ? (previous.data as T) : undefined
    await table.put({
      owner,
      id,
      data: change(current),
      updatedAt: nextTimestamp(previous),
      deleted: 0,
      dirty: 1,
    })
  })
  writeListeners.forEach((fn) => fn())
}

/** Borrado lógico: se vacía y se marca, para que el borrado llegue a otros dispositivos. */
export async function deleteRecord(collection: Collection, owner: string, id: string) {
  const table = db.records(collection)
  await db.transaction('rw', table, async () => {
    const previous = await table.get([owner, id])
    if (previous) await table.put({ ...previous, data: {}, updatedAt: nextTimestamp(previous), deleted: 1, dirty: 1 })
  })
  writeListeners.forEach((fn) => fn())
}

/**
 * Escribe varios registros a la vez: o entran todos o ninguno. Cuentan como una edición
 * nueva, así que recuperan también lo que se hubiera borrado.
 */
export async function importRecords(
  owner: string,
  incoming: Partial<Record<Collection, { id: string; data: unknown }[]>>,
) {
  await db.transaction('rw', COLLECTIONS.map((c) => db.records(c)), async () => {
    for (const collection of COLLECTIONS) {
      const table = db.records(collection)
      for (const { id, data } of incoming[collection] ?? []) {
        const previous = await table.get([owner, id])
        // Lo que no cambia no se vuelve a subir.
        if (previous && !previous.deleted && JSON.stringify(previous.data) === JSON.stringify(data)) continue
        await table.put({ owner, id, data, updatedAt: nextTimestamp(previous), deleted: 0, dirty: 1 })
      }
    }
  })
  writeListeners.forEach((fn) => fn())
}

/** Entreno en curso. Vive solo en este dispositivo hasta que se termina. */
const draftKey = (owner: string) => `draft:${owner}`

export async function readDraft<T>(owner: string): Promise<T | null> {
  const saved = await db.meta.get(draftKey(owner))
  return saved ? (JSON.parse(saved.value) as T) : null
}

export async function writeDraft(owner: string, draft: unknown) {
  if (draft) await db.meta.put({ key: draftKey(owner), value: JSON.stringify(draft) })
  else await db.meta.delete(draftKey(owner))
}

export async function countPending(owner: string): Promise<number> {
  const counts = await Promise.all(
    COLLECTIONS.map((c) => db.records(c).where('[owner+dirty]').equals([owner, 1]).count()),
  )
  return counts.reduce((a, b) => a + b, 0)
}

/** Pasa a la cuenta los datos creados sin ella. */
export async function adoptGuestData(userId: string) {
  await db.transaction('rw', [...COLLECTIONS.map((c) => db.records(c)), db.meta, db.photos], async () => {
    await db.photos.where('owner').equals(GUEST).modify({ owner: userId })
    const draft = await db.meta.get(draftKey(GUEST))
    if (draft) {
      if (!(await db.meta.get(draftKey(userId)))) await db.meta.put({ ...draft, key: draftKey(userId) })
      await db.meta.delete(draftKey(GUEST))
    }
    for (const collection of COLLECTIONS) {
      const table = db.records(collection)
      for (const record of await table.where('owner').equals(GUEST).toArray()) {
        if (!(await table.get([userId, record.id]))) {
          // El perfil es único por cuenta: con fecha mínima, si la cuenta ya tenía
          // uno en la nube prevalece ese; si no, se sube el de este dispositivo.
          const updatedAt = collection === 'profiles' ? 1 : record.updatedAt
          await table.put({ ...record, owner: userId, updatedAt, dirty: 1 })
        }
        await table.delete([GUEST, record.id])
      }
    }
  })
}

/** Elimina del dispositivo lo de un usuario al cerrar sesión. Las fotos se quedan: no hay otra copia. */
export async function wipeOwner(owner: string) {
  await db.transaction('rw', [...COLLECTIONS.map((c) => db.records(c)), db.meta], async () => {
    for (const collection of COLLECTIONS) await db.records(collection).where('owner').equals(owner).delete()
    await db.meta.where('key').startsWith(`cursor:${owner}:`).delete()
    await db.meta.delete(draftKey(owner))
  })
}
