import type { Macros } from './calculator'
import type { DietPreferences } from './dishes'
import { adaptDays, reachProtein, WEEK_DAYS, type MealPlan } from './plan'

export interface DietTemplate {
  id: string
  name: string
  summary: string
  /** Desayunos y tentempiés se van alternando; comidas y cenas, una por día. */
  breakfasts: string
  snacks: string
  lunches: string
  dinners: string
}

export const DIET_TEMPLATES: DietTemplate[] = [
  {
    id: 'mediterranea',
    name: 'Mediterránea',
    summary: 'Pescado, legumbres, verdura y aceite de oliva, con poca carne roja.',
    breakfasts: 'tostada-jamon bol-yogur tostada-huevo',
    snacks: 'fruta-nueces yogur-fruta',
    lunches: 'bacalao-garbanzos pollo-arroz lentejas-verduras atun-ensalada-pasta pollo-ensalada-garbanzos gambas-cuscus ternera-patata',
    dinners: 'tortilla-patata merluza-patata sardinas-tomate revuelto-champinones salmon-arroz berenjena-requeson merluza-arroz',
  },
  {
    id: 'proteica',
    name: 'Alta en carne magra y huevo',
    summary: 'Platos sencillos de pollo, pavo, ternera y claras, los clásicos del gimnasio.',
    breakfasts: 'tortilla-claras bol-queso-batido tortitas-avena',
    snacks: 'queso-batido-platano bocadillo-pavo tortitas-pavo',
    lunches: 'pollo-arroz ternera-bolonesa pavo-quinoa pollo-curry ternera-arroz pavo-pasta pollo-fajitas',
    dinners: 'merluza-patata pavo-crema-calabaza atun-patata cerdo-patata salmon-boniato revuelto-champinones ternera-patata',
  },
  {
    id: 'vegetariana',
    name: 'Vegetariana',
    summary: 'Sin carne ni pescado: legumbres, huevo, lácteos y soja.',
    breakfasts: 'avena-leche tostada-huevo bol-queso-batido',
    snacks: 'requeson-pera hummus-zanahoria yogur-fruta',
    lunches: 'lentejas-verduras pasta-mozzarella garbanzos-curry soja-bolonesa tofu-quinoa soja-chili seitan-cuscus',
    dinners: 'tortilla-patata tofu-arroz revuelto-champinones berenjena-requeson arroz-huevo pizza-tortilla tempeh-boniato',
  },
  {
    id: 'vegana',
    name: 'Vegana',
    summary: 'Todo vegetal, con soja, legumbres y seitán para llegar a la proteína.',
    breakfasts: 'avena-soja revuelto-tofu bol-yogur-soja',
    snacks: 'edamame-fruta batido-soja yogur-soja-fruta',
    lunches: 'soja-chili tofu-quinoa seitan-cuscus garbanzos-curry soja-bolonesa edamame-bol lentejas-verduras',
    dinners: 'tofu-arroz seitan-patata tempeh-boniato soja-tacos soja-patata alubias-verduras tofu-arroz',
  },
]

export const templateMenus = (t: DietTemplate) => {
  const [breakfasts, snacks, lunches, dinners] = [t.breakfasts, t.snacks, t.lunches, t.dinners].map((s) => s.split(' ')) as [
    string[], string[], string[], string[],
  ]
  return WEEK_DAYS.map((_, i) => [
    { slot: 'desayuno' as const, dishId: breakfasts[i % breakfasts.length]! },
    { slot: 'comida' as const, dishId: lunches[i]! },
    { slot: 'merienda' as const, dishId: snacks[i % snacks.length]! },
    { slot: 'cena' as const, dishId: dinners[i]! },
  ])
}

export const planFromTemplate = (t: DietTemplate, target: Macros, preferences: DietPreferences): MealPlan => ({
  name: t.name,
  createdAt: Date.now(),
  target,
  days: reachProtein(adaptDays(templateMenus(t), target, preferences), target, preferences),
})
