/** Lo que puede hacer que un alimento no encaje con una preferencia. */
export type FoodTag = 'carne' | 'cerdo' | 'pescado' | 'huevo' | 'lactosa' | 'gluten' | 'frutos_secos'

export interface Food {
  name: string
  /** Por 100 g: kcal, proteína, hidratos (sin fibra) y grasa. Valores medios aproximados. */
  per100: [kcal: number, protein: number, carbs: number, fat: number]
  tags: FoodTag[]
  /** Se reparte en piezas enteras. */
  unit?: { grams: number; one: string; many: string }
}

const f = (name: string, per100: Food['per100'], tags: FoodTag[] = [], unit?: [number, string, string]): Food => ({
  name,
  per100,
  tags,
  ...(unit && { unit: { grams: unit[0], one: unit[1], many: unit[2] } }),
})
const slice: [number, string, string] = [30, 'rebanada', 'rebanadas']

// Los pesos son en crudo, salvo legumbres y conservas, que van cocidas y escurridas.
export const FOODS = {
  avena: f('Copos de avena', [370, 13.5, 59, 7], ['gluten']),
  pan: f('Pan integral', [247, 10, 41, 3.4], ['gluten'], slice),
  pan_sg: f('Pan sin gluten', [250, 4, 46, 4.5], [], slice),
  tortitas_arroz: f('Tortitas de arroz', [385, 8, 81, 3], [], [8, 'tortita', 'tortitas']),
  arroz: f('Arroz', [355, 7, 78, 0.9]),
  arroz_integral: f('Arroz integral', [360, 7.5, 74, 2.7]),
  pasta: f('Pasta integral', [348, 13, 64, 2.5], ['gluten']),
  cuscus: f('Cuscús', [360, 12.5, 70, 1.5], ['gluten']),
  quinoa: f('Quinoa', [368, 14, 57, 6]),
  patata: f('Patata', [77, 2, 17, 0.1]),
  boniato: f('Boniato', [83, 1.6, 17.5, 0.1]),
  tortilla_maiz: f('Tortillas de maíz', [218, 5.7, 41, 2.9], [], [25, 'tortilla', 'tortillas']),
  tortilla_trigo: f('Tortillas de trigo', [300, 8, 50, 7], ['gluten'], [60, 'tortilla', 'tortillas']),
  garbanzos: f('Garbanzos cocidos', [139, 8, 18, 2.6]),
  lentejas: f('Lentejas cocidas', [108, 8.8, 14, 0.4]),
  alubias: f('Alubias cocidas', [108, 8, 15, 0.5]),
  guisantes: f('Guisantes', [72, 5.4, 9, 0.4]),

  pollo: f('Pechuga de pollo', [110, 23, 0, 1.8], ['carne']),
  pavo: f('Pechuga de pavo', [107, 23, 0.5, 1.2], ['carne']),
  ternera: f('Ternera magra', [131, 21.5, 0, 5], ['carne']),
  ternera_picada: f('Carne picada de ternera', [137, 21, 0, 5.7], ['carne']),
  cerdo: f('Lomo de cerdo', [139, 21.5, 0, 5.8], ['carne', 'cerdo']),
  jamon: f('Jamón serrano', [235, 31, 0.5, 12], ['carne', 'cerdo']),
  merluza: f('Merluza', [77, 16.5, 0, 1.2], ['pescado']),
  bacalao: f('Bacalao', [78, 17.8, 0, 0.7], ['pescado']),
  salmon: f('Salmón', [201, 20, 0, 13.4], ['pescado']),
  atun: f('Atún al natural', [107, 24.5, 0, 1], ['pescado']),
  sardinas: f('Sardinas', [161, 20, 0, 9], ['pescado']),
  gambas: f('Gambas', [86, 20, 0.2, 0.6], ['pescado']),
  huevo: f('Huevo', [143, 12.6, 0.7, 9.5], ['huevo'], [60, 'huevo', 'huevos']),
  claras: f('Claras de huevo', [50, 11, 0.7, 0.2], ['huevo']),
  leche: f('Leche semidesnatada', [47, 3.3, 4.8, 1.6], ['lactosa']),
  yogur: f('Yogur natural', [61, 3.6, 4.5, 3.2], ['lactosa']),
  queso_batido: f('Queso fresco batido 0 %', [47, 8, 3.5, 0.1], ['lactosa']),
  queso_fresco: f('Queso fresco', [172, 12, 3, 12.5], ['lactosa']),
  mozzarella: f('Mozzarella', [250, 18, 1.5, 19], ['lactosa']),
  requeson: f('Requesón', [98, 12, 3.5, 4], ['lactosa']),
  bebida_soja: f('Bebida de soja', [38, 3.3, 1.7, 1.9]),
  yogur_soja: f('Yogur de soja', [49, 4, 2.5, 2.5]),
  tofu: f('Tofu firme', [134, 14, 1.5, 8]),
  tempeh: f('Tempeh', [194, 19, 8, 9.5]),
  soja_texturizada: f('Soja texturizada (en seco)', [335, 50, 20, 3]),
  seitan: f('Seitán', [130, 24, 5, 1.5], ['gluten']),
  edamame: f('Edamame', [124, 12, 7, 5.2]),

  platano: f('Plátano', [88, 1.1, 20, 0.3], [], [120, 'plátano', 'plátanos']),
  manzana: f('Manzana', [53, 0.3, 12, 0.2], [], [180, 'manzana', 'manzanas']),
  naranja: f('Naranja', [45, 0.9, 9.5, 0.1], [], [200, 'naranja', 'naranjas']),
  pera: f('Pera', [54, 0.4, 12, 0.1], [], [170, 'pera', 'peras']),
  kiwi: f('Kiwi', [57, 1.1, 11, 0.5], [], [75, 'kiwi', 'kiwis']),
  fresas: f('Fresas', [33, 0.7, 6, 0.3]),
  arandanos: f('Arándanos', [54, 0.7, 11.5, 0.3]),
  datiles: f('Dátiles', [290, 2.5, 67, 0.4]),

  brocoli: f('Brócoli', [34, 2.8, 4, 0.4]),
  espinacas: f('Espinacas', [24, 2.9, 1.4, 0.4]),
  calabacin: f('Calabacín', [17, 1.2, 2, 0.3]),
  pimiento: f('Pimiento', [27, 1, 4.5, 0.3]),
  tomate: f('Tomate', [19, 0.9, 2.9, 0.2]),
  tomate_triturado: f('Tomate triturado', [30, 1.3, 5, 0.2]),
  cebolla: f('Cebolla', [37, 1.1, 7.5, 0.1]),
  zanahoria: f('Zanahoria', [37, 0.9, 7, 0.2]),
  ensalada: f('Ensalada verde', [16, 1.3, 1.6, 0.2]),
  judias_verdes: f('Judías verdes', [30, 1.8, 4.3, 0.2]),
  champinones: f('Champiñones', [23, 3, 1.5, 0.3]),
  berenjena: f('Berenjena', [22, 1, 3, 0.2]),
  pepino: f('Pepino', [13, 0.7, 2, 0.1]),
  coliflor: f('Coliflor', [25, 1.9, 3, 0.3]),
  calabaza: f('Calabaza', [25, 1, 5, 0.1]),
  esparragos: f('Espárragos', [21, 2.2, 2, 0.1]),

  aceite: f('Aceite de oliva', [899, 0, 0, 99.9]),
  aguacate: f('Aguacate', [160, 2, 1.9, 14.7]),
  aceitunas: f('Aceitunas', [145, 1, 0.8, 15]),
  nueces: f('Nueces', [680, 15, 7, 65], ['frutos_secos']),
  almendras: f('Almendras', [595, 21, 9, 50], ['frutos_secos']),
  crema_cacahuete: f('Crema de cacahuete', [610, 25, 13, 50], ['frutos_secos']),
  pipas: f('Pipas de calabaza', [585, 30, 5, 49]),
  chia: f('Semillas de chía', [440, 17, 5, 31]),
  hummus: f('Hummus', [240, 7.5, 11, 17.5]),
  leche_coco: f('Leche de coco para cocinar', [180, 1.6, 3, 18]),
} satisfies Record<string, Food>
export type FoodId = keyof typeof FOODS
export const getFood = (id: string): Food | undefined => (FOODS as Record<string, Food>)[id]
