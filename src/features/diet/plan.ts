import type { Macros } from './calculator'
import { dishesToPropose, fits, getDish, type Dish, type DietPreferences, type DishKind, type Role } from './dishes'
import { getFood, type FoodId } from './foods'

export type Slot = 'desayuno' | 'media_manana' | 'comida' | 'merienda' | 'cena'
export const SLOTS: Record<Slot, string> = {
  desayuno: 'Desayuno',
  media_manana: 'Media mañana',
  comida: 'Comida',
  merienda: 'Merienda',
  cena: 'Cena',
}
export const WEEK_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

export interface MealItem {
  food: FoodId
  grams: number
}
export interface Meal {
  slot: Slot
  dishId: string
  items: MealItem[]
}
export interface MealPlan {
  name: string
  createdAt: number
  /** Objetivo diario con el que se calcularon las cantidades. */
  target: Macros
  /** Siete días, de lunes a domingo. */
  days: Meal[][]
  /** Lo que ya está tachado en la lista de la compra. */
  bought?: FoodId[]
}

/** Reparto de las calorías del día según el número de comidas. */
const SHARES: Record<DietPreferences['mealsPerDay'], [Slot, number][]> = {
  3: [['desayuno', 0.27], ['comida', 0.4], ['cena', 0.33]],
  4: [['desayuno', 0.24], ['comida', 0.34], ['merienda', 0.14], ['cena', 0.28]],
  5: [['desayuno', 0.21], ['media_manana', 0.11], ['comida', 0.31], ['merienda', 0.11], ['cena', 0.26]],
}
export const kindOf = (slot: Slot): DishKind =>
  slot === 'desayuno' ? 'desayuno' : slot === 'comida' || slot === 'cena' ? 'principal' : 'tentempie'

export function macrosOf(items: MealItem[]): Macros {
  const total: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  for (const { food, grams } of items) {
    const [kcal, protein, carbs, fat] = getFood(food)?.per100 ?? [0, 0, 0, 0]
    total.kcal += (kcal * grams) / 100
    total.protein += (protein * grams) / 100
    total.carbs += (carbs * grams) / 100
    total.fat += (fat * grams) / 100
  }
  return total
}
export const dayMacros = (meals: Meal[]) => macrosOf(meals.flatMap((m) => m.items))

/** Lo lejos que se está del objetivo. Pesan más las calorías y quedarse corto de proteína. */
function distance(actual: Macros, target: Macros) {
  const off = (key: keyof Macros) => (actual[key] - target[key]) / Math.max(1, target[key])
  const protein = off('protein')
  return 4 * Math.abs(off('kcal')) + (protein < 0 ? 2.5 : 1) * Math.abs(protein) + 0.6 * Math.abs(off('carbs')) + 0.8 * Math.abs(off('fat'))
}

/** Raciones razonables respecto a la receta base. */
const [MIN_SCALE, MAX_SCALE] = [0.3, 3]
const NOTHING = [0, 0, 0, 0] as const
const stepOf = (food: FoodId) => getFood(food)?.unit?.grams ?? 5

/** Verdura y fruta acompañan al tamaño del plato, pero menos que el resto. */
function sideAmount({ food, grams }: MealItem, scale: number) {
  const step = getFood(food)?.unit?.grams ?? 10
  return Math.max(step, Math.round((grams * Math.min(1.5, Math.max(0.5, scale))) / step) * step)
}

interface Part {
  food: FoodId
  role: Role
  base: number
  grams: number
  /** Calorías, proteína, hidratos y grasa en 100 g. */
  per100: readonly number[]
}

/** Lo mismo que `distance(macrosOf(parts), target)`, sin crear objetos: se calcula miles de veces por plan. */
function distanceTo(target: Macros) {
  const kcalBase = Math.max(1, target.kcal)
  const proteinBase = Math.max(1, target.protein)
  const carbsBase = Math.max(1, target.carbs)
  const fatBase = Math.max(1, target.fat)
  return (parts: Part[]) => {
    let kcal = 0
    let protein = 0
    let carbs = 0
    let fat = 0
    for (const { per100, grams } of parts) {
      kcal += (per100[0]! * grams) / 100
      protein += (per100[1]! * grams) / 100
      carbs += (per100[2]! * grams) / 100
      fat += (per100[3]! * grams) / 100
    }
    const off = (protein - target.protein) / proteinBase
    return (
      4 * Math.abs((kcal - target.kcal) / kcalBase) +
      (off < 0 ? 2.5 : 1) * Math.abs(off) +
      0.6 * Math.abs((carbs - target.carbs) / carbsBase) +
      0.8 * Math.abs((fat - target.fat) / fatBase)
    )
  }
}

/**
 * Ajusta las cantidades de los platos al objetivo: primero moviendo a la vez todos los
 * ingredientes de cada tipo y después redondeando a cantidades fáciles de pesar.
 */
export function fitDishes(dishes: { dish: Dish; share: number }[], target: Macros): MealItem[][] {
  const meals = dishes.map(({ dish, share }) => {
    const scale = (share * target.kcal) / macrosOf(dish.ingredients).kcal
    return dish.ingredients.map((i): Part & { scaled: number } => ({
      food: i.food,
      role: i.role,
      base: i.grams,
      grams: i.role === '=' ? sideAmount(i, scale) : i.grams,
      scaled: i.grams * scale,
      per100: getFood(i.food)?.per100 ?? NOTHING,
    }))
  })
  const parts = meals.flat()
  const distanceOf = distanceTo(target)
  const adjustable = parts.filter((p) => p.role !== '=')
  const clamp = (p: Part, grams: number) => Math.min(p.base * MAX_SCALE, Math.max(p.base * MIN_SCALE, grams))

  const factor = { p: 1, c: 1, f: 1 }
  const apply = () => {
    for (const p of adjustable) p.grams = clamp(p, p.scaled * factor[p.role as 'p' | 'c' | 'f'])
    return distanceOf(parts)
  }
  let best = apply()
  for (const step of [0.4, 0.2, 0.1, 0.05, 0.02]) {
    for (let improved = true, turns = 0; improved && turns < 12; turns++) {
      improved = false
      for (const role of ['p', 'c', 'f'] as const)
        for (const delta of [step, -step]) {
          const previous = factor[role]
          factor[role] = Math.max(0.1, previous + delta)
          const result = apply()
          if (result < best - 1e-6) {
            best = result
            improved = true
          } else factor[role] = previous
        }
    }
  }
  apply()

  for (const p of adjustable) {
    const step = stepOf(p.food)
    p.grams = Math.max(step, Math.round(p.grams / step) * step)
  }
  best = distanceOf(parts)
  for (let improved = true, turns = 0; improved && turns < 40; turns++) {
    improved = false
    for (const p of adjustable)
      for (const delta of [stepOf(p.food), -stepOf(p.food)]) {
        const next = p.grams + delta
        if (next <= 0 || next !== clamp(p, next)) continue
        p.grams = next
        const result = distanceOf(parts)
        if (result < best - 1e-6) {
          best = result
          improved = true
        } else p.grams = next - delta
      }
  }
  return meals.map((meal) => meal.map(({ food, grams }) => ({ food, grams })))
}

/** Generador pseudoaleatorio con semilla: la misma semilla da siempre el mismo plan. */
function random(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const mainFood = (dish: Dish) => dish.ingredients.find((i) => i.role === 'p')?.food

const ATTEMPTS = 14
/** Días distintos de la semana; los demás los repiten, para cocinar una vez y comer dos. */
const MENUS = 4
/** Desayunos y tentempiés distintos en cada comida del día: son los que menos cansa repetir. */
const LIGHT_CHOICES = 2

export function generatePlan(target: Macros, preferences: DietPreferences, seed: number): Omit<MealPlan, 'name'> {
  const next = random(seed)
  const pick = <T,>(list: T[]) => list[Math.floor(next() * list.length)]!
  const slots = SHARES[preferences.mealsPerDay]
  const menus: Meal[][] = []

  while (menus.length < MENUS) {
    const planned = menus.flat()
    const used = new Set(planned.map((m) => m.dishId))
    const foods = new Set(planned.flatMap((m) => m.items.map((i) => i.food)))
    let best: { score: number; meals: Meal[] } | null = null
    for (let i = 0; i < ATTEMPTS; i++) {
      const chosen: Dish[] = []
      for (const [slot] of slots) {
        const kind = kindOf(slot)
        const options = dishesToPropose(kind, preferences).filter((d) => !chosen.includes(d))
        const known = new Set(planned.filter((m) => m.slot === slot).map((m) => m.dishId))
        const wanted =
          kind !== 'principal' && known.size >= LIGHT_CHOICES
            ? options.filter((d) => known.has(d.id))
            : options.filter((d) => !used.has(d.id))
        chosen.push(pick(wanted.length ? wanted : options))
      }
      const items = fitDishes(chosen.map((dish, j) => ({ dish, share: slots[j]![1] })), target)
      const proteins = chosen.map(mainFood).filter(Boolean)
      const repeated = proteins.length - new Set(proteins).size
      // Cada alimento que aún no estaba alarga la lista de la compra.
      const extra = new Set(items.flat().map((item) => item.food).filter((food) => !foods.has(food))).size
      const score = distance(macrosOf(items.flat()), target) + repeated * 0.15 + extra * 0.03
      if (!best || score < best.score)
        best = { score, meals: chosen.map((dish, j) => ({ slot: slots[j]![0], dishId: dish.id, items: items[j]! })) }
    }
    menus.push(best!.meals)
  }
  return { createdAt: Date.now(), target, days: WEEK_DAYS.map((_, day) => structuredClone(menus[day % MENUS]!)) }
}

/**
 * Lleva unos menús a otro objetivo y preferencias: conserva los platos que encajan,
 * cambia los que no y recalcula las cantidades.
 */
export function adaptDays(
  days: Pick<Meal, 'slot' | 'dishId'>[][],
  target: Macros,
  preferences: DietPreferences,
): Meal[][] {
  const used = new Map<string, number>()
  const count = (id: string) => used.set(id, (used.get(id) ?? 0) + 1)
  for (const { dishId } of days.flat()) count(dishId)

  return days.map((day) => {
    const chosen: Dish[] = []
    const slots = SHARES[preferences.mealsPerDay]
    for (const [slot] of slots) {
      // Al pasar a cinco comidas no hay media mañana en el menú: se elige una.
      const planned = getDish(day.find((m) => m.slot === slot)?.dishId ?? '')
      if (planned && fits(planned, preferences) && !chosen.includes(planned)) {
        chosen.push(planned)
        continue
      }
      const options = dishesToPropose(kindOf(slot), preferences).filter(
        (d) => !chosen.includes(d) && !day.some((m) => m.dishId === d.id),
      )
      const pool = options.length ? options : dishesToPropose(kindOf(slot), preferences).filter((d) => !chosen.includes(d))
      const replacement = pool.reduce((a, b) => ((used.get(b.id) ?? 0) < (used.get(a.id) ?? 0) ? b : a))
      count(replacement.id)
      chosen.push(replacement)
    }
    const items = fitDishes(chosen.map((dish, j) => ({ dish, share: slots[j]![1] })), target)
    return chosen.map((dish, j) => ({ slot: slots[j]![0], dishId: dish.id, items: items[j]! }))
  })
}

/** Cambia un plato por otro con calorías y macros parecidos; el resto del día no se toca. */
export const swapDish = (meal: Meal, dish: Dish): Meal => ({
  ...meal,
  dishId: dish.id,
  items: fitDishes([{ dish, share: 1 }], macrosOf(meal.items))[0]!,
})

export function formatItem({ food, grams }: MealItem) {
  const unit = getFood(food)?.unit
  if (!unit || grams % unit.grams !== 0) return `${grams} g`
  const n = grams / unit.grams
  return `${n} ${n === 1 ? unit.one : unit.many} (${grams} g)`
}

/** El mismo plato en la misma comida del día. */
export const sameMeal = (a: Meal, b: Meal) => a.slot === b.slot && a.dishId === b.dishId

/** Cambia un plato solo ese día o en todos los que sale a la misma hora. */
export function swapInWeek(days: Meal[][], day: number, index: number, dish: Dish, everyDay: boolean): Meal[][] {
  const meal = days[day]![index]!
  return days.map((meals, i) => (i === day || everyDay ? meals.map((m) => (sameMeal(m, meal) ? swapDish(m, dish) : m)) : meals))
}
