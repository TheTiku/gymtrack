import { useLiveQuery } from 'dexie-react-hooks'
import { db, deleteRecord, updateRecord } from '@/db/local'
import type { Units } from '@/features/profile/profile'
import { dayKey } from '@/lib/time'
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

/** Fuera de aquí es casi seguro un despiste al escribir, y estropearía las gráficas. */
const limitsOf = (metric: BodyMetric) => (metric === 'peso' ? [20, 400] : [10, 300]) as [number, number]

/** Qué dato no puede ser correcto, dicho para quien lo ha escrito; null si todos valen. */
export function bodyProblem(values: BodyValues, units: Units): string | null {
  const wrong = METRIC_IDS.find((m) => {
    const [min, max] = limitsOf(m)
    return values[m] !== undefined && (values[m] < min || values[m] > max)
  })
  return wrong ? `Revisa este dato: ${BODY_METRICS[wrong].toLowerCase()}, ${formatBody(wrong, values[wrong]!, units)}.` : null
}

const DAY = 86_400_000
/**
 * Peso medio de los últimos 7 días y cambio frente a los 7 anteriores. El peso sube y baja
 * de un día a otro: la media enseña hacia dónde va de verdad. Null si no hay con qué calcularla.
 */
export function weightTrend(entries: BodyEntry[], now = Date.now()): { average: number; change: number | null } | null {
  const today = dateOf(dayKey(now))
  const averageOf = (from: number, to: number) => {
    const values = entries.flatMap(({ date, values: { peso } }) => {
      const days = Math.round((today - dateOf(date)) / DAY)
      return peso && days >= from && days < to ? [peso] : []
    })
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null
  }
  const average = averageOf(0, 7)
  const before = averageOf(7, 14)
  return average === null ? null : { average, change: before === null ? null : average - before }
}

/** Valores de una medida, del más antiguo al más reciente. */
export const seriesOf = (entries: BodyEntry[], metric: BodyMetric) =>
  entries.flatMap(({ date, values }) => (values[metric] ? [{ at: dateOf(date), value: values[metric] }] : [])).reverse()
