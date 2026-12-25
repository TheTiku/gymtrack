import type { Goal } from '@/features/profile/profile'

export type Sex = 'hombre' | 'mujer'
export type Activity = 'baja' | 'ligera' | 'media' | 'alta'

/** Datos fijos de la persona. El peso sale de los registros corporales. */
export interface DietBody {
  sex: Sex
  birthYear: number
  heightCm: number
  activity: Activity
}

export interface Macros {
  kcal: number
  /** En gramos. */
  protein: number
  carbs: number
  fat: number
}

export interface Targets extends Macros {
  /** Gasto diario estimado, sin ajustar al objetivo. */
  maintenance: number
  /** Por qué no se ha aplicado el recorte habitual, si es el caso. */
  limit: 'bajo_peso' | 'minimo' | null
}

export const ACTIVITY: Record<Activity, { label: string; hint: string; factor: number }> = {
  baja: { label: 'Baja', hint: 'Trabajo sentado y poco ejercicio', factor: 1.2 },
  ligera: { label: 'Ligera', hint: 'Entrenas 1 o 2 días o caminas a menudo', factor: 1.375 },
  media: { label: 'Media', hint: 'Entrenas de 3 a 5 días por semana', factor: 1.55 },
  alta: { label: 'Alta', hint: 'Entrenas casi a diario o tu trabajo es físico', factor: 1.725 },
}

/** Punto de partida según los días de entreno a la semana. */
export const activityFor = (days = 3): Activity => (days < 3 ? 'ligera' : days > 5 ? 'alta' : 'media')

export const LIMITS = { age: [18, 100], heightCm: [120, 230], weightKg: [35, 300] } as const
export const within = (value: number | null, [min, max]: readonly [number, number]): value is number =>
  value !== null && value >= min && value <= max

/** Qué falta o qué dato no puede ser correcto; null si se puede calcular. */
export function bodyDataProblem(age: number | null, heightCm: number | null, weightKg: number | null): string | null {
  if (age !== null && age >= 10 && age < LIMITS.age[0]) return 'Este cálculo es solo para adultos. Si eres menor de 18, pide consejo a un profesional.'
  if (age === null || heightCm === null || weightKg === null) return 'Completa tus datos para ver tus calorías.'
  if (!within(age, LIMITS.age)) return 'Revisa tu edad.'
  if (!within(heightCm, LIMITS.heightCm)) return 'Revisa tu altura. Va en centímetros, por ejemplo 170.'
  if (!within(weightKg, LIMITS.weightKg)) return 'Revisa tu peso.'
  return null
}

/** Mucha gente escribe su altura en metros: 1,75 son 175 cm. */
export const heightInCm = (typed: number) => Math.round(typed < 3 && !Number.isInteger(typed) ? typed * 100 : typed)

const ADJUSTMENT: Record<Goal, number> = { fuerza: 1.05, hipertrofia: 1.1, perdida_grasa: 0.8 }
const PROTEIN_PER_KG: Record<Goal, number> = { fuerza: 1.8, hipertrofia: 1.8, perdida_grasa: 2 }
/** No se recomienda bajar de aquí sin supervisión, aunque la fórmula lo diga. */
const MIN_KCAL: Record<Sex, number> = { hombre: 1500, mujer: 1200 }

export const ageOf = (birthYear: number, now = new Date()) => now.getFullYear() - birthYear

/** Calorías con la fórmula de Mifflin-St Jeor y reparto de macros según el objetivo. */
export function calculateTargets(body: DietBody, weightKg: number, goal: Goal, now = new Date()): Targets {
  const { sex, birthYear, heightCm, activity } = body
  const resting = 10 * weightKg + 6.25 * heightCm - 5 * ageOf(birthYear, now) + (sex === 'hombre' ? 5 : -161)
  const maintenance = resting * ACTIVITY[activity].factor
  const meters = heightCm / 100
  const bmi = weightKg / meters ** 2

  let kcal = maintenance * ADJUSTMENT[goal]
  let limit: Targets['limit'] = null
  if (goal === 'perdida_grasa') {
    if (bmi < 18.5) {
      kcal = maintenance
      limit = 'bajo_peso'
    } else if (kcal < MIN_KCAL[sex]) {
      kcal = MIN_KCAL[sex]
      limit = 'minimo'
    }
  }
  kcal = Math.round(kcal / 10) * 10

  // Con mucho sobrepeso, calcular por kilo total daría un exceso de proteína.
  const reference = Math.min(weightKg, 27 * meters ** 2)
  const protein = Math.round(Math.min(reference * PROTEIN_PER_KG[goal], (kcal * 0.35) / 4))
  const fat = Math.round((kcal * 0.28) / 9)
  const carbs = Math.round((kcal - protein * 4 - fat * 9) / 4)
  return { kcal, protein, carbs, fat, maintenance: Math.round(maintenance / 10) * 10, limit }
}
