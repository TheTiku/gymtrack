import { formatNumber } from '@/lib/units'
import type { FoodId } from './foods'
import { getFood } from './foods'
import { formatItem, type Meal, type MealItem } from './plan'

/** Secciones del súper, en un orden cómodo para recorrerlo. */
export const AISLES: Record<string, FoodId[]> = {
  'Fruta y verdura': [
    'platano', 'manzana', 'naranja', 'pera', 'kiwi', 'fresas', 'arandanos', 'aguacate', 'patata', 'boniato', 'brocoli',
    'espinacas', 'calabacin', 'pimiento', 'tomate', 'cebolla', 'zanahoria', 'ensalada', 'judias_verdes', 'champinones',
    'berenjena', 'pepino', 'coliflor', 'calabaza', 'esparragos',
  ],
  'Carne y pescado': [
    'pollo', 'pavo', 'ternera', 'ternera_picada', 'cerdo', 'jamon', 'merluza', 'bacalao', 'salmon', 'sardinas', 'gambas',
  ],
  'Huevos y lácteos': ['huevo', 'claras', 'leche', 'yogur', 'queso_batido', 'queso_fresco', 'mozzarella', 'requeson'],
  'Proteína vegetal': ['bebida_soja', 'yogur_soja', 'tofu', 'tempeh', 'soja_texturizada', 'seitan', 'edamame', 'hummus'],
  'Pan, cereales y pasta': [
    'avena', 'pan', 'pan_sg', 'tortitas_arroz', 'arroz', 'arroz_integral', 'pasta', 'cuscus', 'quinoa', 'tortilla_maiz',
    'tortilla_trigo',
  ],
  Despensa: [
    'garbanzos', 'lentejas', 'alubias', 'guisantes', 'atun', 'tomate_triturado', 'aceite', 'aceitunas', 'nueces', 'almendras',
    'crema_cacahuete', 'pipas', 'chia', 'datiles', 'leche_coco',
  ],
}

/** Todo lo que pide el plan en una semana, sumado y por secciones. */
export function shoppingList(days: Meal[][]): { aisle: string; items: MealItem[] }[] {
  const grams = new Map<FoodId, number>()
  for (const item of days.flat().flatMap((meal) => meal.items)) grams.set(item.food, (grams.get(item.food) ?? 0) + item.grams)
  return Object.entries(AISLES)
    .map(([aisle, foods]) => ({
      aisle,
      items: foods.filter((food) => grams.has(food)).map((food) => ({ food, grams: grams.get(food)! })),
    }))
    .filter(({ items }) => items.length > 0)
}

export const formatAmount = (item: MealItem) =>
  !getFood(item.food)?.unit && item.grams >= 1000 ? `${formatNumber(item.grams / 1000)} kg` : formatItem(item)
