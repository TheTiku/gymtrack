import 'fake-indexeddb/auto'
import { getRecord } from '@/db/local'
import type { Profile } from '@/features/profile/profile'
import { recentFoods } from '@/features/diet/log'
import { describe, expect, it } from 'vitest'
import { calculateTargets, type DietBody, type Macros } from '@/features/diet/calculator'
import { DEFAULT_PREFERENCES, dishesFor, isSubstitute, DISHES, EXCLUSIONS, fits, getDish, type DietPreferences, type Eating, type Exclusion } from '@/features/diet/dishes'
import { FOODS, getFood } from '@/features/diet/foods'
import { adaptDays, dayMacros, formatItem, generatePlan, macrosOf, swapDish, swapInWeek, type Meal } from '@/features/diet/plan'
import { addEaten, isFavorite, toggleFavorite, mealItemId, mealToItem, totalOf, type FoodLog } from '@/features/diet/log'
import { AISLES, formatAmount, shoppingList } from '@/features/diet/shopping'
import { DIET_TEMPLATES, planFromTemplate, templateMenus } from '@/features/diet/templates'

const now = new Date(2026, 5, 1)
const body: DietBody = { sex: 'hombre', birthYear: 1996, heightCm: 180, activity: 'media' }

describe('calculadora', () => {
  it('aplica Mifflin-St Jeor, actividad y objetivo', () => {
    // Reposo: 800 + 1125 - 150 + 5 = 1780; por 1,55 = 2759.
    expect(calculateTargets(body, 80, 'hipertrofia', now)).toMatchObject({ maintenance: 2760, kcal: 3030, protein: 144, limit: null })
    expect(calculateTargets(body, 80, 'perdida_grasa', now)).toMatchObject({ kcal: 2210, protein: 160 })
    expect(calculateTargets({ ...body, sex: 'mujer' }, 80, 'fuerza', now).maintenance).toBe(2500)
  })
  it('los macros suman las calorías', () => {
    for (const goal of ['fuerza', 'hipertrofia', 'perdida_grasa'] as const)
      for (const weight of [45, 80, 160]) {
        const t = calculateTargets(body, weight, goal, now)
        expect(Math.abs(t.protein * 4 + t.carbs * 4 + t.fat * 9 - t.kcal)).toBeLessThan(5)
        expect(t.carbs).toBeGreaterThan(50)
      }
  })
  it('no recorta con bajo peso ni por debajo del mínimo', () => {
    const low = calculateTargets(body, 55, 'perdida_grasa', now)
    expect(low).toMatchObject({ limit: 'bajo_peso', kcal: low.maintenance })
    const small: DietBody = { sex: 'mujer', birthYear: 1956, heightCm: 150, activity: 'baja' }
    expect(calculateTargets(small, 50, 'perdida_grasa', now)).toMatchObject({ limit: 'minimo', kcal: 1200 })
  })
})

describe('alimentos y platos', () => {
  it('las calorías de cada alimento cuadran con sus macros', () => {
    for (const [id, { per100: [kcal, p, c, f] }] of Object.entries(FOODS)) {
      if (id === 'cerveza' || id === 'vino') continue // las del alcohol no son de ningún macro
      const estimate = p * 4 + c * 4 + f * 9
      expect(Math.abs(kcal - estimate), id).toBeLessThan(Math.max(8, kcal * 0.18))
    }
  })
  it('todos los ingredientes existen y no se repite ningún plato', () => {
    expect(new Set(DISHES.map((d) => d.id)).size).toBe(DISHES.length)
    expect(new Set(DISHES.map((d) => d.name)).size).toBe(DISHES.length)
    for (const d of DISHES)
      for (const i of d.ingredients) {
        expect(getFood(i.food), `${d.id} ${i.food}`).toBeDefined()
        expect(['p', 'c', 'f', '=']).toContain(i.role)
        expect(i.grams, `${d.id} ${i.food}`).toBeGreaterThan(0)
        const unit = getFood(i.food)!.unit
        if (unit) expect(i.grams % unit.grams, `${d.id} ${i.food}`).toBe(0)
      }
  })
  it('cualquier combinación de preferencias deja platos para variar', () => {
    const all = Object.keys(EXCLUSIONS) as Exclusion[]
    for (const eating of ['todo', 'vegetariano', 'vegano'] as Eating[]) {
      const strict = { eating, without: all, mealsPerDay: 5 as const }
      expect(dishesFor('desayuno', strict).length).toBeGreaterThanOrEqual(5)
      expect(dishesFor('tentempie', strict).length).toBeGreaterThanOrEqual(5)
      expect(dishesFor('principal', strict).length).toBeGreaterThanOrEqual(8)
    }
  })
  it('respeta lo que excluye cada preferencia', () => {
    const can = (id: string, p: Partial<DietPreferences>) => fits(getDish(id)!, { ...DEFAULT_PREFERENCES, ...p })
    expect(can('tostada-huevo', { eating: 'vegetariano' })).toBe(true)
    expect(can('tostada-huevo', { eating: 'vegano' })).toBe(false)
    expect(can('bacalao-garbanzos', { eating: 'vegetariano' })).toBe(false)
    expect(can('avena-leche', { without: ['lactosa'] })).toBe(false)
    expect(can('cerdo-arroz', { without: ['cerdo'] })).toBe(false)
    expect(can('pollo-arroz', { without: Object.keys(EXCLUSIONS) as Exclusion[] })).toBe(true)
  })
})

const TARGETS: Macros[] = [
  { kcal: 1200, protein: 95, carbs: 121, fat: 37 },
  { kcal: 1600, protein: 120, carbs: 168, fat: 50 },
  { kcal: 2200, protein: 150, carbs: 246, fat: 68 },
  { kcal: 3000, protein: 144, carbs: 396, fat: 93 },
  { kcal: 3800, protein: 180, carbs: 504, fat: 118 },
]
const STRICT: Exclusion[] = ['lactosa', 'gluten', 'frutos_secos', 'huevo', 'pescado', 'cerdo']

function check(days: Meal[][], target: Macros, preferences: DietPreferences, label: string, minProtein: number) {
  expect(days, label).toHaveLength(7)
  for (const day of days) {
    expect(day, label).toHaveLength(preferences.mealsPerDay)
    expect(new Set(day.map((m) => m.dishId)).size, label).toBe(day.length)
    for (const m of day) expect(fits(getDish(m.dishId)!, preferences), `${label} ${m.dishId}`).toBe(true)
    const total = dayMacros(day)
    // En los extremos no siempre se llega con raciones razonables.
    if (target.kcal === 3800 && preferences.mealsPerDay === 3) continue // la app aconseja más comidas
    const margin = target.kcal === 1200 || target.kcal === 3800 ? 0.1 : 0.03
    expect(Math.abs(total.kcal / target.kcal - 1), `${label} kcal ${Math.round(total.kcal)}`).toBeLessThan(margin)
  }
  // La proteína se compensa a lo largo de la semana.
  const protein = days.reduce((sum, d) => sum + dayMacros(d).protein, 0) / 7
  expect(protein / target.protein, `${label} proteína ${Math.round(protein)}`).toBeGreaterThan(minProtein)
}

describe('planes', () => {
  it.each<Eating>(['todo', 'vegetariano', 'vegano'])('se acercan al objetivo con cualquier preferencia: %s', (eating) => {
    for (const target of [TARGETS[0]!, TARGETS[2]!, TARGETS[4]!])
      for (const without of [[], STRICT] as Exclusion[][])
        for (const mealsPerDay of [3, 5] as const) {
          const preferences = { eating, without, mealsPerDay }
          check(generatePlan(target, preferences, 7).days, target, preferences, `${target.kcal} ${eating} [${without}] ${mealsPerDay}`, eating === 'todo' ? 0.97 : 0.85)
        }
  })
  it('las plantillas usan platos reales y se adaptan', () => {
    for (const t of DIET_TEMPLATES) {
      for (const m of templateMenus(t).flat()) expect(getDish(m.dishId), `${t.id} ${m.dishId}`).toBeDefined()
      for (const target of TARGETS)
        for (const p of [DEFAULT_PREFERENCES, { eating: 'vegano', without: STRICT, mealsPerDay: 5 }, { eating: 'vegetariano', without: ['lactosa'], mealsPerDay: 3 }] as DietPreferences[])
          check(planFromTemplate(t, target, p).days, target, p, `${t.id} ${target.kcal} ${p.eating}`, 0.75)
    }
  })
  it('las plantillas cumplen lo que anuncian sin cambiar nada', () => {
    for (const eating of ['vegetariano', 'vegano'] as const) {
      const t = DIET_TEMPLATES.find((x) => x.id === (eating === 'vegano' ? 'vegana' : 'vegetariana'))!
      for (const m of templateMenus(t).flat()) expect(fits(getDish(m.dishId)!, { ...DEFAULT_PREFERENCES, eating }), m.dishId).toBe(true)
    }
  })
  it('la semilla repite el plan y otra lo cambia', () => {
    const ids = (seed: number) => generatePlan(TARGETS[2]!, DEFAULT_PREFERENCES, seed).days.flat().map((m) => m.dishId).join()
    expect(ids(1)).toBe(ids(1))
    expect(ids(1)).not.toBe(ids(2))
  })
  it('repite menús para acortar la compra, pero nunca dos días seguidos', () => {
    for (const seed of [3, 4, 5]) {
      const { days } = generatePlan(TARGETS[2]!, DEFAULT_PREFERENCES, seed)
      const mains = days.map((d) => d.filter((m) => m.slot === 'comida' || m.slot === 'cena').map((m) => m.dishId))
      expect(new Set(mains.flat()).size).toBe(8)
      for (const [i, day] of mains.slice(1).entries()) expect(day.some((id) => mains[i]!.includes(id))).toBe(false)
      expect(shoppingList(days).flatMap((a) => a.items).length).toBeLessThanOrEqual(35)
    }
  })
  it('un plato se cambia un solo día o todos los que sale', () => {
    const { days } = generatePlan(TARGETS[2]!, DEFAULT_PREFERENCES, 5)
    const index = days[0]!.findIndex((m) => m.slot === 'comida')
    const used = new Set(days.flat().map((m) => m.dishId))
    const dish = dishesFor('principal', DEFAULT_PREFERENCES).find((d) => !used.has(d.id))!
    const changed = (everyDay: boolean) => swapInWeek(days, 0, index, dish, everyDay).flatMap((d, i) => (d[index]!.dishId === dish.id ? [i] : []))
    expect(changed(false)).toEqual([0])
    expect(changed(true)).toEqual([0, 4])
  })
  it('cambiar un plato mantiene las calorías de esa comida', () => {
    const day = generatePlan(TARGETS[2]!, DEFAULT_PREFERENCES, 5).days[0]!
    const lunch = day.find((m) => m.slot === 'comida')!
    for (const dish of dishesFor('principal', DEFAULT_PREFERENCES)) {
      const swapped = swapDish(lunch, dish)
      expect(swapped.dishId).toBe(dish.id)
      expect(Math.abs(macrosOf(swapped.items).kcal / macrosOf(lunch.items).kcal - 1), dish.id).toBeLessThan(0.1)
    }
  })
  it('las plantillas llegan a la proteína también para perder grasa', () => {
    const target = calculateTargets({ sex: 'mujer', birthYear: 1994, heightCm: 158, activity: 'media' }, 75, 'perdida_grasa', now)
    for (const t of DIET_TEMPLATES)
      for (const mealsPerDay of [3, 4, 5] as const)
        for (const day of planFromTemplate(t, target, { ...DEFAULT_PREFERENCES, mealsPerDay }).days)
          expect(dayMacros(day).protein / target.protein, `${t.name} ${mealsPerDay}`).toBeGreaterThan(0.85)
  })
  it('las cantidades son de un plato normal', () => {
    for (const target of TARGETS)
      for (let seed = 0; seed < 20; seed++)
        for (const meal of generatePlan(target, DEFAULT_PREFERENCES, seed).days.slice(0, 4).flat()) {
          const dish = getDish(meal.dishId)!
          const scale = macrosOf(meal.items).kcal / macrosOf(dish.ingredients).kcal
          for (const { food, grams, role } of dish.ingredients)
            if (role === 'p') expect(meal.items.find((i) => i.food === food)!.grams / (grams * Math.min(3, scale)), `${dish.name}: ${food}`).toBeGreaterThan(0.4)
        }
  })
  it('adaptar conserva los platos que encajan', () => {
    const plan = generatePlan(TARGETS[2]!, DEFAULT_PREFERENCES, 5)
    const adapted = adaptDays(plan.days, TARGETS[3]!, DEFAULT_PREFERENCES)
    expect(adapted.flat().map((m) => m.dishId)).toEqual(plan.days.flat().map((m) => m.dishId))
  })
  it('muestra piezas enteras cuando las hay', () => {
    expect(formatItem({ food: 'huevo', grams: 120 })).toBe('2 huevos (120 g)')
    expect(formatItem({ food: 'pan', grams: 30 })).toBe('1 rebanada (30 g)')
    expect(formatItem({ food: 'arroz', grams: 75 })).toBe('75 g')
  })
})

describe('lista de la compra', () => {
  it('cada alimento de los platos está en una sola sección', () => {
    const used = new Set(DISHES.flatMap((d) => d.ingredients.map((i) => i.food)))
    expect(Object.values(AISLES).flat().sort()).toEqual([...used].sort())
  })
  it('suma toda la semana sin perder nada', () => {
    const { days } = generatePlan({ kcal: 2500, protein: 150, carbs: 280, fat: 80 }, DEFAULT_PREFERENCES, 7)
    const items = shoppingList(days).flatMap((a) => a.items)
    const sum = (list: { grams: number }[]) => list.reduce((total, i) => total + i.grams, 0)
    expect(sum(items)).toBe(sum(days.flat().flatMap((m) => m.items)))
    expect(new Set(items.map((i) => i.food)).size).toBe(items.length)
  })
  it('enseña cantidades fáciles de comprar', () => {
    expect(formatAmount({ food: 'arroz', grams: 1250 })).toBe('1,25 kg')
    expect(formatAmount({ food: 'arroz', grams: 400 })).toBe('400 g')
    expect(formatAmount({ food: 'huevo', grams: 1200 })).toBe('20 huevos (1200 g)')
  })
})

it('lo comido guarda los valores del plato', () => {
  const meal: Meal = { slot: 'comida', dishId: 'x', items: [{ food: 'arroz', grams: 100 }, { food: 'pollo', grams: 200 }] }
  const item = mealToItem(meal)
  expect(item).toMatchObject({ id: mealItemId(meal), kcal: 575, protein: 53 })
  expect(totalOf([item, item]).kcal).toBe(1150)
  expect(totalOf([])).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 })
})

it('los recientes salen sin repetir, los últimos primero y sin los platos del plan', () => {
  const item = (id: string, name: string, kcal = 100) => ({ id, name, kcal, protein: 1, carbs: 1, fat: 1 })
  const logs = [{ items: [item('a', 'Pan'), item('comida:x', 'Arroz'), item('b', 'Kiwi')] }, { items: [item('c', 'Pan'), item('d', 'Pan', 200)] }]
  expect(recentFoods(logs).map((i) => i.id)).toEqual(['b', 'a', 'd'])
})

it('marcar todo el menú añade solo lo que falta y conserva lo demás', async () => {
  const item = (id: string, kcal: number) => ({ id, name: id, kcal, protein: 1, carbs: 1, fat: 1 })
  await addEaten('ana', '2026-12-25', item('extra', 90))
  await addEaten('ana', '2026-12-25', item('desayuno:a', 300))
  await addEaten('ana', '2026-12-25', item('comida:b', 700), item('cena:c', 500))
  const log = await getRecord<FoodLog>('food_logs', 'ana', '2026-12-25')
  expect(log?.items.map((i) => i.id)).toEqual(['extra', 'desayuno:a', 'comida:b', 'cena:c'])
  expect(totalOf(log!.items).kcal).toBe(1590)
})

it('las favoritas se marcan, se quitan y no se repiten en recientes', async () => {
  const item = (id: string, name: string) => ({ id, name, kcal: 100, protein: 1, carbs: 1, fat: 1 })
  const favorites = async () => (await getRecord<Profile>('profiles', 'eva', 'me'))?.favoriteFoods ?? []
  await toggleFavorite('eva', item('1', 'Yogur'))
  await toggleFavorite('eva', item('2', 'Café'))
  expect((await favorites()).map((f) => f.name)).toEqual(['Café', 'Yogur'])
  // La misma comida apuntada otro día lleva otro identificador.
  expect(isFavorite(await favorites(), item('9', 'Yogur'))).toBe(true)
  expect(recentFoods([{ items: [item('8', 'Pan'), item('9', 'Yogur')] }], await favorites()).map((f) => f.name)).toEqual(['Pan'])
  await toggleFavorite('eva', item('9', 'Yogur'))
  expect((await favorites()).map((f) => f.name)).toEqual(['Café'])
})

describe('platos que se proponen', () => {
  const dishes = (preferences: DietPreferences) =>
    Array.from({ length: 60 }, (_, seed) => generatePlan(TARGETS[2]!, preferences, seed).days.flat())
      .flat()
      .map((m) => getDish(m.dishId)!)

  it('a quien come de todo no le salen sustitutos', () => {
    expect(dishes(DEFAULT_PREFERENCES).filter((d) => isSubstitute(d, DEFAULT_PREFERENCES)).map((d) => d.name)).toEqual([])
  })
  it('a quien los necesita, sí', () => {
    const has = (preferences: DietPreferences, food: string) => dishes(preferences).some((d) => d.ingredients.some((i) => i.food === food))
    expect(has({ ...DEFAULT_PREFERENCES, without: ['gluten'] }, 'pan_sg')).toBe(true)
    expect(has({ ...DEFAULT_PREFERENCES, without: ['lactosa'] }, 'bebida_soja')).toBe(true)
    expect(has({ ...DEFAULT_PREFERENCES, eating: 'vegetariano' }, 'tofu')).toBe(true)
  })
})
