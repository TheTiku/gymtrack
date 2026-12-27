import { COLLECTIONS, db, PROFILE_ID, type Collection } from '@/db/local'
import { SLOTS } from '@/features/diet/plan'
import { EXCLUSIONS } from '@/features/diet/dishes'
import { ACTIVITY } from '@/features/diet/calculator'
import { METRIC_IDS } from '@/features/body/model'
import { isPhoto } from '@/features/profile/photo'
import { parseDay } from './csv'


/** Lo que se va a escribir en la base local, venga de una copia o de un CSV. */
export type Incoming = Partial<Record<Collection, { id: string; data: object }[]>>

const FORMAT = 'gymtrack'
const VERSION = 1

/** Un archivo que no se puede importar. El mensaje se enseña tal cual. */
export class ImportError extends Error {}

export async function createBackup(owner: string): Promise<string> {
  const data: Incoming = {}
  for (const collection of COLLECTIONS) {
    const records = await db.records(collection).where('owner').equals(owner).toArray()
    data[collection] = records.filter((r) => !r.deleted).map((r) => ({ id: r.id, data: r.data as object }))
  }
  return JSON.stringify({ format: FORMAT, version: VERSION, createdAt: new Date().toISOString(), data })
}

// Comprobación de la forma de los datos: un archivo dañado o editado a mano no debe
// dejar en la base nada que luego rompa una pantalla.
type Check = (value: unknown) => boolean
const text: Check = (v) => typeof v === 'string' && v.length <= 5000
const flag: Check = (v) => typeof v === 'boolean'
const num: Check = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0
const positive: Check = (v) => num(v) && v !== 0
const oneOf = (...values: unknown[]): Check => (v) => values.includes(v)
const orNull = (check: Check): Check => (v) => v === null || check(v)
const optional = (check: Check): Check => (v) => v === undefined || check(v)
const list = (check: Check, max = 1000): Check => (v) => Array.isArray(v) && v.length <= max && v.every(check)
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const shape = (fields: Record<string, Check>): Check => (v) =>
  isObject(v) && Object.entries(fields).every(([key, check]) => check(v[key]))
const range: Check = (v) => Array.isArray(v) && v.length === 2 && v.every(positive)

const macros = { kcal: positive, protein: num, carbs: num, fat: num }

const eatenItem = shape({ id: text, name: text, kcal: num, protein: num, carbs: num, fat: num })

const CHECKS: Record<Collection, Check> = {
  // Lo que falte en el perfil se completa con los valores por defecto.
  profiles: shape({
    name: optional(text),
    photo: optional(isPhoto),
    units: optional(oneOf('kg', 'lb')),
    goal: optional(oneOf('fuerza', 'hipertrofia', 'perdida_grasa')),
    accent: optional(text),
    theme: optional(oneOf('dark', 'light', 'system')),
    dietBody: optional(
      shape({ sex: oneOf('hombre', 'mujer'), birthYear: positive, heightCm: positive, activity: oneOf(...Object.keys(ACTIVITY)) }),
    ),
    dietPreferences: optional(
      shape({ eating: oneOf('todo', 'vegetariano', 'vegano'), without: list(oneOf(...Object.keys(EXCLUSIONS))), mealsPerDay: oneOf(3, 4, 5) }),
    ),
    expert: optional(flag),
    firstStepsHidden: optional(flag),
    dietPlan: optional(text),
    favoriteFoods: optional(list(eatenItem)),
    bars: optional((v) => isObject(v) && Object.values(v).every(positive)),
    reminder: optional(shape({ days: list(oneOf(1, 2, 3, 4, 5, 6, 7), 7), time: (v) => typeof v === 'string' && /^\d\d:\d\d$/.test(v) })),
  }),
  workouts: shape({
    name: text,
    startedAt: positive,
    endedAt: orNull(positive),
    light: optional(flag),
    exercises: list(
      shape({
        id: text,
        exerciseId: text,
        notes: text,
        restSeconds: num,
        linkedToNext: flag,
        repRange: optional(range),
        easy: optional(flag),
        sets: list(shape({ id: text, warmup: flag, weight: orNull(num), reps: orNull(num), rpe: orNull(num), done: flag })),
      }),
    ),
  }),
  routines: shape({
    name: text,
    createdAt: num,
    program: optional(shape({ startedAt: num, perWeek: oneOf(1, 2, 3, 4, 5, 6, 7) })),
    days: list(
      shape({
        id: text,
        name: text,
        exercises: list(
          shape({ id: text, exerciseId: text, sets: positive, repRange: range, restSeconds: num, linkedToNext: flag }),
        ),
      }),
    ),
  }),
  body_entries: (v) => isObject(v) && METRIC_IDS.every((m) => optional(num)(v[m])),
  goals: shape({ period: oneOf('semana', 'mes'), metric: oneOf('entrenos', 'tiempo', 'volumen'), target: positive }),
  meal_plans: shape({
    name: text,
    createdAt: num,
    target: shape(macros),
    days: (v) =>
      Array.isArray(v) &&
      v.length === 7 &&
      v.every(list(shape({ slot: oneOf(...Object.keys(SLOTS)), dishId: text, items: list(shape({ food: text, grams: num })) }))),
    bought: optional(list(text)),
  }),
  food_logs: shape({ items: list(eatenItem), water: optional(num) }),
}

const isValidId = (collection: Collection, id: unknown): id is string =>
  typeof id === 'string' &&
  id.length >= 1 &&
  id.length <= 64 &&
  (collection !== 'profiles' || id === PROFILE_ID) &&
  ((collection !== 'body_entries' && collection !== 'food_logs') || parseDay(id) === id)

export function parseBackup(source: string): Incoming {
  let file: unknown
  try {
    file = JSON.parse(source)
  } catch {
    throw new ImportError('El archivo está dañado o no es una copia de GymTrack.')
  }
  if (!isObject(file) || file.format !== FORMAT || !isObject(file.data))
    throw new ImportError('El archivo no es una copia de GymTrack.')
  if (file.version !== VERSION)
    throw new ImportError('La copia es de una versión más nueva de GymTrack. Actualiza la app e inténtalo otra vez.')

  const incoming: Incoming = {}
  for (const collection of COLLECTIONS) {
    const records = file.data[collection] ?? []
    if (!Array.isArray(records)) throw new ImportError('La copia está dañada: no se ha importado nada.')
    incoming[collection] = records.map((record: unknown) => {
      if (!isObject(record) || !isValidId(collection, record.id) || !CHECKS[collection](record.data))
        throw new ImportError('La copia está dañada: no se ha importado nada.')
      return { id: record.id, data: record.data as object }
    })
  }
  return incoming
}
