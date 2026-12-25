import { useLiveQuery } from 'dexie-react-hooks'
import { db, getRecord, updateRecord } from '@/db/local'
import type { Macros } from './calculator'
import { getDish } from './dishes'
import { macrosOf, type Meal } from './plan'

/** Algo que se ha comido, con sus valores ya calculados: no cambia aunque luego cambie el plan. */
export interface EatenItem extends Macros {
  id: string
  name: string
}
/** Lo comido en un día; la fecha (YYYY-MM-DD) es su identificador. */
export interface FoodLog {
  items: EatenItem[]
  /** Vasos de agua. */
  water?: number
}

export const useFoodLog = (owner: string, date: string): EatenItem[] | undefined =>
  useLiveQuery(async () => (await getRecord<FoodLog>('food_logs', owner, date))?.items ?? [], [owner, date])

const RECENT = 8
/** Lo último que se ha añadido fuera del plan, sin repetir, para volver a apuntarlo con un toque. */
export const recentFoods = (logs: FoodLog[]): EatenItem[] => {
  const found = new Map<string, EatenItem>()
  for (const { items } of logs)
    for (const item of items.toReversed()) {
      const key = `${item.name} ${item.kcal}`
      // Los platos del plan llevan "comida:plato" como identificador y ya se marcan aparte.
      if (!item.id.includes(':') && !found.has(key)) found.set(key, item)
    }
  return [...found.values()].slice(0, RECENT)
}

export const useRecentFoods = (owner: string): EatenItem[] =>
  useLiveQuery(async () => {
    const records = await db.records('food_logs').where('owner').equals(owner).toArray()
    const logs = records.filter((r) => !r.deleted).sort((a, b) => b.id.localeCompare(a.id))
    return recentFoods(logs.map((r) => r.data as FoodLog))
  }, [owner]) ?? []

/** El mismo plato en la misma comida da el mismo identificador: así se sabe si está marcado. */
export const mealItemId = ({ slot, dishId }: Meal) => `${slot}:${dishId}`

export const mealToItem = (meal: Meal): EatenItem => ({
  id: mealItemId(meal),
  name: getDish(meal.dishId)?.name ?? 'Plato',
  ...macrosOf(meal.items),
})

const change = (owner: string, date: string, edit: (items: EatenItem[]) => EatenItem[]) =>
  updateRecord<FoodLog>('food_logs', owner, date, (log) => ({ ...log, items: edit(log?.items ?? []) }))

export const useWater = (owner: string, date: string): number | undefined =>
  useLiveQuery(async () => (await getRecord<FoodLog>('food_logs', owner, date))?.water ?? 0, [owner, date])
export const addWater = (owner: string, date: string, glasses: 1 | -1) =>
  updateRecord<FoodLog>('food_logs', owner, date, (log) => ({ items: [], ...log, water: Math.max(0, (log?.water ?? 0) + glasses) }))

export const addEaten = (owner: string, date: string, ...added: EatenItem[]) =>
  change(owner, date, (items) => [...items.filter((i) => !added.some((a) => a.id === i.id)), ...added])
export const removeEaten = (owner: string, date: string, id: string) =>
  change(owner, date, (items) => items.filter((i) => i.id !== id))

export function totalOf(items: Macros[]): Macros {
  const total: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  for (const item of items) for (const key of Object.keys(total) as (keyof Macros)[]) total[key] += item[key]
  return total
}
