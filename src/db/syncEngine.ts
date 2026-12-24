import { COLLECTIONS, db, type Collection, type LocalRecord } from './local'

/** Fila tal y como viaja a y desde Supabase. */
export interface RemoteRow {
  user_id: string
  id: string
  data: unknown
  updated_at: string
  deleted: boolean
  server_updated_at?: string
}

export interface Remote {
  /** Filas cambiadas desde `since`, ordenadas por server_updated_at e id. */
  pull(collection: Collection, userId: string, since: string | null, offset: number, limit: number): Promise<RemoteRow[]>
  push(collection: Collection, rows: RemoteRow[]): Promise<void>
}

const PULL_PAGE = 500
const PUSH_BATCH = 100
/** Se repiten los últimos segundos por si una escritura simultánea se confirmó con retraso. */
const OVERLAP_MS = 10_000

const cursorKey = (owner: string, c: Collection) => `cursor:${owner}:${c}`

async function pull(remote: Remote, owner: string, collection: Collection) {
  const table = db.records(collection)
  const cursor = (await db.meta.get(cursorKey(owner, collection)))?.value ?? null
  const since = cursor && new Date(Date.parse(cursor) - OVERLAP_MS).toISOString()
  let newest = cursor

  for (let offset = 0; ; offset += PULL_PAGE) {
    const rows = await remote.pull(collection, owner, since, offset, PULL_PAGE)
    await db.transaction('rw', table, async () => {
      for (const row of rows) {
        const local = await table.get([owner, row.id])
        const updatedAt = Date.parse(row.updated_at)
        // Sin cambios pendientes manda el servidor; con ellos, la edición más reciente.
        if (local?.dirty && local.updatedAt >= updatedAt) continue
        await table.put({
          owner,
          id: row.id,
          data: row.data,
          updatedAt,
          deleted: row.deleted ? 1 : 0,
          dirty: 0,
        })
      }
    })
    newest = rows.at(-1)?.server_updated_at ?? newest
    if (rows.length < PULL_PAGE) break
  }
  if (newest && newest !== cursor) await db.meta.put({ key: cursorKey(owner, collection), value: newest })
}

async function push(remote: Remote, owner: string, collection: Collection) {
  const table = db.records(collection)
  const pending = await table.where('[owner+dirty]').equals([owner, 1]).toArray()
  for (let i = 0; i < pending.length; i += PUSH_BATCH) {
    const batch = pending.slice(i, i + PUSH_BATCH)
    await remote.push(collection, batch.map(toRow))
    await db.transaction('rw', table, async () => {
      for (const sent of batch) {
        const now = await table.get([owner, sent.id])
        // Si se editó mientras se subía, sigue pendiente.
        if (now && now.updatedAt === sent.updatedAt) await table.update([owner, sent.id], { dirty: 0 })
      }
    })
  }
}

const toRow = (r: LocalRecord): RemoteRow => ({
  user_id: r.owner,
  id: r.id,
  data: r.data,
  updated_at: new Date(r.updatedAt).toISOString(),
  deleted: r.deleted === 1,
})

/** Primero baja y luego sube, para que los conflictos se resuelvan en local. */
export async function syncAll(remote: Remote, owner: string) {
  await Promise.all(
    COLLECTIONS.map(async (collection) => {
      await pull(remote, owner, collection)
      await push(remote, owner, collection)
    }),
  )
}
