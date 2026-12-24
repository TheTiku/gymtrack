import { useLiveQuery } from 'dexie-react-hooks'
import { db, deleteRecord, updateRecord } from '@/db/local'
import type { Units } from '@/features/profile/profile'
import { formatNumber, formatWeight } from '@/lib/units'

/** El peso se guarda en kg y las medidas en cm. */
export const BODY_METRICS = {
  peso: 'Peso',
  cintura: 'Cintura',
  pecho: 'Pecho',
  cadera: 'Cadera',
  brazo: 'Brazo',
  muslo: 'Muslo',
} as const
export type BodyMetric = keyof typeof BODY_METRICS
export const METRIC_IDS = Object.keys(BODY_METRICS) as BodyMetric[]

export type BodyValues = Partial<Record<BodyMetric, number>>
/** Un registro por día; la fecha (YYYY-MM-DD) es su identificador. */
export interface BodyEntry {
  date: string
  values: BodyValues
}

/** Registros del más reciente al más antiguo; undefined mientras se leen. */
export function useBodyEntries(owner: string): BodyEntry[] | undefined {
  return useLiveQuery(async () => {
    const records = await db.records('body_entries').where('owner').equals(owner).toArray()
    return records
      .filter((r) => !r.deleted)
      .map((r) => ({ date: r.id, values: r.data as BodyValues }))
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [owner])
}

export const saveBodyEntry = (owner: string, { date, values }: BodyEntry) =>
  updateRecord<BodyValues>('body_entries', owner, date, () => values)
export const deleteBodyEntry = (owner: string, date: string) => deleteRecord('body_entries', owner, date)

/** Mediodía local: evita que el cambio de hora mueva el día. */
export const dateOf = (date: string) => new Date(`${date}T12:00`).getTime()

export const formatBody = (metric: BodyMetric, value: number, units: Units) =>
  metric === 'peso' ? formatWeight(value, units) : `${formatNumber(value)} cm`

/** Valores de una medida, del más antiguo al más reciente. */
export const seriesOf = (entries: BodyEntry[], metric: BodyMetric) =>
  entries.flatMap(({ date, values }) => (values[metric] ? [{ at: dateOf(date), value: values[metric] }] : [])).reverse()
