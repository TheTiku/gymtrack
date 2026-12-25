import { getFood, type FoodId, type FoodTag } from './foods'

/** Dónde encaja un plato: desayuno, tentempié o plato principal (comida y cena). */
export type DishKind = 'desayuno' | 'tentempie' | 'principal'
/** Qué aporta el ingrediente: decide cómo se ajusta su cantidad. "=" no cambia. */
export type Role = 'p' | 'c' | 'f' | '='

export interface Ingredient {
  food: FoodId
  grams: number
  role: Role
}
export interface Dish {
  id: string
  name: string
  kind: DishKind
  ingredients: Ingredient[]
}

const ROWS: Record<DishKind, [id: string, name: string, ingredients: string][]> = {
  desayuno: [
    ['avena-leche', 'Avena con leche, plátano y nueces', 'avena 60 c, leche 250 p, platano 120 =, nueces 15 f'],
    ['avena-soja', 'Avena con bebida de soja, arándanos y almendras', 'avena 60 c, bebida_soja 300 p, arandanos 80 =, almendras 15 f'],
    ['tostada-huevo', 'Tostadas con huevos y tomate', 'pan 60 c, huevo 120 p, tomate 100 =, aceite 5 f'],
    ['tostada-jamon', 'Tostadas con tomate y jamón serrano', 'pan 90 c, jamon 40 p, tomate 100 =, aceite 10 f'],
    ['tostada-aguacate-pavo', 'Tostadas de aguacate con pavo', 'pan 60 c, pavo 70 p, aguacate 60 f, tomate 50 ='],
    ['tostada-queso', 'Tostadas de queso fresco y fresas', 'pan 60 c, queso_fresco 80 p, fresas 150 =, nueces 10 f'],
    ['bol-queso-batido', 'Bol de queso batido, avena y fruta', 'queso_batido 250 p, avena 40 c, fresas 150 =, almendras 15 f'],
    ['bol-yogur', 'Yogur con avena, kiwi y nueces', 'yogur 250 p, avena 40 c, kiwi 75 =, nueces 15 f'],
    ['tortilla-claras', 'Tortilla de claras con pan y fruta', 'claras 150 p, huevo 60 =, pan 60 c, naranja 200 =, aceite 5 f'],
    ['tortitas-avena', 'Tortitas de avena y plátano', 'avena 50 c, claras 120 p, platano 120 =, crema_cacahuete 15 f'],
    ['tostada-salmon', 'Tostadas de salmón y aguacate', 'pan 60 c, salmon 60 p, aguacate 50 f, pepino 50 ='],
    ['tostada-tofu-sg', 'Tostadas sin gluten con tofu y tomate', 'pan_sg 60 c, tofu 100 p, tomate 100 =, aceite 5 f'],
    ['revuelto-tofu', 'Revuelto de tofu con patata y espinacas', 'tofu 130 p, patata 200 c, espinacas 80 =, aceite 5 f'],
    ['bol-yogur-soja', 'Yogur de soja con plátano, dátiles y pipas', 'yogur_soja 300 p, platano 120 =, datiles 25 c, pipas 20 f'],
    ['quinoa-dulce', 'Quinoa con bebida de soja y manzana', 'quinoa 50 c, bebida_soja 300 p, manzana 180 =, chia 15 f'],
    ['tacos-huevo', 'Tortillas de maíz con huevo y aguacate', 'tortilla_maiz 75 c, huevo 120 p, aguacate 40 f, tomate 80 ='],
    ['tacos-alubias', 'Tortillas de maíz con alubias y aguacate', 'tortilla_maiz 75 c, alubias 120 p, aguacate 50 f, tomate 80 ='],
  ],
  tentempie: [
    ['yogur-fruta', 'Yogur con fresas y almendras', 'yogur 125 p, fresas 150 c, almendras 15 f'],
    ['queso-batido-platano', 'Queso batido con plátano', 'queso_batido 200 p, platano 120 c, nueces 10 f'],
    ['bocadillo-pavo', 'Bocadillo de pavo y tomate', 'pan 60 c, pavo 60 p, tomate 50 =, aceite 5 f'],
    ['bocadillo-atun', 'Bocadillo de atún', 'pan 60 c, atun 60 p, tomate 50 =, aceite 5 f'],
    ['fruta-nueces', 'Manzana con nueces', 'manzana 180 c, nueces 20 f'],
    ['requeson-pera', 'Requesón con pera', 'requeson 150 p, pera 170 c, nueces 10 f'],
    ['huevo-fruta', 'Huevos cocidos y naranja', 'huevo 120 p, naranja 200 c'],
    ['tostada-cacahuete', 'Tostada de crema de cacahuete y plátano', 'pan 30 c, crema_cacahuete 15 f, platano 120 =, leche 200 p'],
    ['yogur-soja-fruta', 'Yogur de soja con arándanos y pipas', 'yogur_soja 250 p, arandanos 100 c, pipas 15 f'],
    ['hummus-zanahoria', 'Hummus con zanahoria y tortitas de arroz', 'hummus 50 f, zanahoria 100 =, tortitas_arroz 24 c'],
    ['edamame-fruta', 'Edamame y naranja', 'edamame 120 p, naranja 200 c'],
    ['batido-soja', 'Batido de soja y plátano', 'bebida_soja 300 p, platano 120 c, chia 10 f'],
    ['tortitas-aguacate', 'Tortitas de arroz con aguacate y tofu', 'tortitas_arroz 24 c, aguacate 40 f, tofu 80 p'],
    ['tortitas-pavo', 'Tortitas de arroz con pavo', 'tortitas_arroz 32 c, pavo 70 p, aguacate 30 f'],
    ['fruta-pipas', 'Pera con pipas de calabaza', 'pera 170 c, pipas 20 f'],
  ],
  principal: [
    ['pollo-arroz', 'Pollo a la plancha con arroz y brócoli', 'pollo 160 p, arroz 70 c, brocoli 200 =, aceite 10 f'],
    ['pollo-boniato', 'Pollo al horno con boniato y judías verdes', 'pollo 160 p, boniato 250 c, judias_verdes 150 =, aceite 10 f'],
    ['pollo-curry', 'Curry de pollo con arroz', 'pollo 160 p, arroz 70 c, pimiento 100 =, cebolla 50 =, leche_coco 60 f'],
    ['pollo-fajitas', 'Fajitas de pollo', 'tortilla_trigo 120 c, pollo 150 p, pimiento 150 =, cebolla 50 =, aguacate 50 f'],
    ['pollo-ensalada-garbanzos', 'Ensalada de pollo y garbanzos', 'pollo 130 p, garbanzos 150 c, ensalada 100 =, tomate 100 =, aceite 10 f'],
    ['pavo-pasta', 'Pasta con pavo y tomate', 'pasta 75 c, pavo 140 p, tomate_triturado 150 =, champinones 100 =, aceite 10 f'],
    ['pavo-quinoa', 'Pavo con quinoa y calabacín', 'pavo 150 p, quinoa 70 c, calabacin 200 =, aceite 10 f'],
    ['pavo-crema-calabaza', 'Pavo a la plancha con crema de calabaza', 'pavo 160 p, calabaza 300 =, patata 200 c, aceite 10 f'],
    ['ternera-patata', 'Ternera con patatas al horno y pimientos', 'ternera 150 p, patata 300 c, pimiento 150 =, aceite 10 f'],
    ['ternera-bolonesa', 'Pasta boloñesa', 'pasta 75 c, ternera_picada 140 p, tomate_triturado 150 =, cebolla 50 =, aceite 5 f'],
    ['ternera-arroz', 'Salteado de ternera con arroz y verduras', 'ternera 150 p, arroz 70 c, pimiento 100 =, zanahoria 80 =, aceite 10 f'],
    ['ternera-chili', 'Chili con carne y arroz', 'ternera_picada 120 p, alubias 120 =, arroz 50 c, tomate_triturado 150 =, aceite 5 f'],
    ['cerdo-patata', 'Lomo de cerdo con puré de patata y ensalada', 'cerdo 150 p, patata 300 c, ensalada 100 =, aceite 10 f'],
    ['cerdo-arroz', 'Lomo de cerdo con arroz y champiñones', 'cerdo 150 p, arroz 70 c, champinones 150 =, aceite 10 f'],
    ['merluza-patata', 'Merluza al horno con patata y cebolla', 'merluza 220 p, patata 300 c, cebolla 100 =, aceite 12 f'],
    ['merluza-arroz', 'Merluza en salsa verde con guisantes y arroz', 'merluza 200 p, guisantes 100 =, arroz 60 c, aceite 12 f'],
    ['bacalao-garbanzos', 'Potaje de garbanzos con bacalao y espinacas', 'bacalao 140 p, garbanzos 220 c, espinacas 150 =, aceite 12 f'],
    ['salmon-arroz', 'Salmón con arroz integral y espárragos', 'salmon 140 p, arroz_integral 65 c, esparragos 150 =, aceite 5 f'],
    ['salmon-boniato', 'Salmón al horno con boniato y brócoli', 'salmon 140 p, boniato 250 c, brocoli 200 =, aceite 5 f'],
    ['atun-ensalada-pasta', 'Ensalada de pasta con atún', 'pasta 75 c, atun 120 p, tomate 100 =, pepino 80 =, aceitunas 30 f, aceite 5 ='],
    ['atun-patata', 'Ensalada de patata, atún y huevo', 'patata 300 c, atun 100 p, huevo 60 =, judias_verdes 100 =, aceite 10 f'],
    ['sardinas-tomate', 'Sardinas con ensalada y pan', 'sardinas 150 p, ensalada 100 =, tomate 150 =, pan 90 c, aceite 5 f'],
    ['gambas-cuscus', 'Cuscús con gambas y verduras', 'cuscus 70 c, gambas 180 p, calabacin 150 =, zanahoria 80 =, aceite 12 f'],
    ['gambas-arroz', 'Arroz salteado con gambas y huevo', 'arroz 65 c, gambas 140 p, huevo 60 =, guisantes 60 =, aceite 8 f'],
    ['tortilla-patata', 'Tortilla de patata al horno con ensalada', 'huevo 180 p, patata 250 c, cebolla 80 =, ensalada 100 =, aceite 8 f'],
    ['revuelto-champinones', 'Revuelto de champiñones y espárragos con pan', 'huevo 120 =, claras 120 p, champinones 150 =, esparragos 100 =, pan 60 c, aceite 5 f'],
    ['arroz-huevo', 'Arroz con huevo y tomate', 'arroz 70 c, huevo 120 =, claras 80 p, tomate_triturado 150 =, aceite 5 f'],
    ['pasta-mozzarella', 'Pasta con mozzarella, tomate y espinacas', 'pasta 75 c, mozzarella 80 p, tomate 150 =, espinacas 80 =, aceite 5 f'],
    ['berenjena-requeson', 'Berenjenas rellenas de requesón y lentejas', 'berenjena 300 =, requeson 150 p, lentejas 150 c, tomate_triturado 100 =, aceite 10 f'],
    ['pizza-tortilla', 'Pizza de tortilla con mozzarella y champiñones', 'tortilla_trigo 120 c, mozzarella 80 p, tomate_triturado 80 =, champinones 100 =, aceite 5 f'],
    ['lentejas-verduras', 'Lentejas con verduras y arroz', 'lentejas 250 p, arroz 40 c, zanahoria 80 =, pimiento 80 =, aceite 10 f'],
    ['garbanzos-curry', 'Curry de garbanzos y tofu con arroz', 'garbanzos 120 =, tofu 120 p, arroz 50 c, espinacas 100 =, leche_coco 40 f'],
    ['alubias-verduras', 'Alubias estofadas con soja texturizada', 'alubias 200 c, soja_texturizada 40 p, tomate_triturado 150 =, zanahoria 80 =, aceite 10 f'],
    ['tofu-arroz', 'Tofu salteado con arroz y brócoli', 'tofu 180 p, arroz 65 c, brocoli 200 =, aceite 5 f'],
    ['tofu-quinoa', 'Ensalada de quinoa con tofu y aguacate', 'quinoa 65 c, tofu 160 p, tomate 100 =, pepino 80 =, aguacate 40 f'],
    ['tempeh-boniato', 'Tempeh con boniato y coliflor', 'tempeh 140 p, boniato 250 c, coliflor 200 =, aceite 5 f'],
    ['soja-bolonesa', 'Pasta con boloñesa de soja', 'pasta 75 c, soja_texturizada 45 p, tomate_triturado 180 =, cebolla 50 =, aceite 10 f'],
    ['soja-chili', 'Chili de soja y alubias con arroz', 'soja_texturizada 40 p, alubias 120 =, arroz 50 c, tomate_triturado 150 =, aceite 10 f'],
    ['soja-tacos', 'Tacos de soja texturizada', 'tortilla_maiz 100 c, soja_texturizada 45 p, pimiento 100 =, tomate 80 =, aguacate 50 f'],
    ['soja-patata', 'Pastel de patata y soja', 'patata 300 c, soja_texturizada 45 p, cebolla 80 =, tomate_triturado 100 =, aceite 10 f'],
    ['seitan-cuscus', 'Seitán con cuscús y verduras', 'seitan 150 p, cuscus 65 c, calabacin 150 =, pimiento 80 =, aceite 12 f'],
    ['seitan-patata', 'Seitán a la plancha con patata y ensalada', 'seitan 150 p, patata 300 c, ensalada 100 =, aceite 12 f'],
    ['edamame-bol', 'Bol de arroz, edamame y aguacate', 'arroz 60 c, edamame 180 p, zanahoria 80 =, pepino 80 =, aguacate 40 f'],
  ],
}

export const DISHES: Dish[] = (Object.keys(ROWS) as DishKind[]).flatMap((kind) =>
  ROWS[kind].map(([id, name, ingredients]) => ({
    id,
    name,
    kind,
    ingredients: ingredients.split(', ').map((text) => {
      const [food, grams, role] = text.split(' ') as [FoodId, string, Role]
      return { food, grams: Number(grams), role }
    }),
  })),
)
const BY_ID = new Map(DISHES.map((d) => [d.id, d]))
export const getDish = (id: string) => BY_ID.get(id)

export type Eating = 'todo' | 'vegetariano' | 'vegano'
export type Exclusion = 'lactosa' | 'gluten' | 'frutos_secos' | 'huevo' | 'pescado' | 'cerdo'

export interface DietPreferences {
  eating: Eating
  without: Exclusion[]
  mealsPerDay: 3 | 4 | 5
}
export const DEFAULT_PREFERENCES: DietPreferences = { eating: 'todo', without: [], mealsPerDay: 4 }

export const EATING: Record<Eating, string> = { todo: 'Como de todo', vegetariano: 'Vegetariana', vegano: 'Vegana' }
export const EXCLUSIONS: Record<Exclusion, string> = {
  lactosa: 'Sin lactosa',
  gluten: 'Sin gluten',
  frutos_secos: 'Sin frutos secos ni cacahuete',
  huevo: 'Sin huevo',
  pescado: 'Sin pescado ni marisco',
  cerdo: 'Sin cerdo',
}

const FORBIDDEN: Record<Eating, FoodTag[]> = {
  todo: [],
  vegetariano: ['carne', 'cerdo', 'pescado'],
  vegano: ['carne', 'cerdo', 'pescado', 'huevo', 'lactosa'],
}

/** Se decide ingrediente a ingrediente: ningún plato se etiqueta a mano. */
export function fits(dish: Dish, { eating, without }: DietPreferences) {
  const forbidden = new Set<FoodTag>([...FORBIDDEN[eating], ...without])
  return !dish.ingredients.some((i) => getFood(i.food)!.tags.some((t) => forbidden.has(t)))
}
export const dishesFor = (kind: DishKind, preferences: DietPreferences) =>
  DISHES.filter((d) => d.kind === kind && fits(d, preferences))

const SOY: FoodId[] = ['tofu', 'tempeh', 'seitan', 'soja_texturizada', 'edamame']
const SOY_DAIRY: FoodId[] = ['bebida_soja', 'yogur_soja']
/** Con menos platos que estos, el menú se repetiría demasiado. */
const ENOUGH = 5

/** Los sustitutos (pan sin gluten, tofu, bebida de soja) son para quien los necesita: a los demás les extrañan. */
export function isSubstitute(dish: Dish, { eating, without }: DietPreferences) {
  const odd: FoodId[] = [
    ...(without.includes('gluten') ? [] : ['pan_sg' as const]),
    ...(eating === 'todo' ? SOY : []),
    ...(eating === 'todo' && !without.includes('lactosa') ? SOY_DAIRY : []),
  ]
  return dish.ingredients.some((i) => odd.includes(i.food))
}

/** Platos para proponer: los de siempre y, si no bastan, también los sustitutos. */
export function dishesToPropose(kind: DishKind, preferences: DietPreferences) {
  const all = dishesFor(kind, preferences)
  const usual = all.filter((d) => !isSubstitute(d, preferences))
  return usual.length >= ENOUGH ? usual : all
}
