import { getExercise, HARD, measureOf, type Equipment } from '@/features/exercises/catalog'
import type { Goal } from '@/features/profile/profile'
import { newDay, newRoutineExercise, type Routine, type RoutineExercise } from './model'

export type Level = 'principiante' | 'intermedio' | 'avanzado'

export interface GeneratorOptions {
  goal: Goal
  days: number
  /** Material disponible además del propio cuerpo. */
  equipment: Equipment[]
  level: Level
}

/**
 * Candidatos de cada tipo de movimiento, del más al menos recomendable.
 * Se elige el primero que permitan el material y el nivel y que no se repita.
 */
const CANDIDATES = {
  press: '0042 0055 0066 0078 0077 0076 g53 g24 0050',
  pressInclinado: '0043 0080 0081 0059 0075 0085 0054',
  apertura: '0048 0056 0060 0062 0050',
  pressVertical: '0004 g18 g19 0031 0038 g47 g55',
  lateral: '0018 0015 0016 0094',
  posterior: 'g16 0035 0032 0017 0023 g49 0020 0028',
  tironVertical: '0087 0098 0096 0095 0090 g21',
  remo: '0026 0025 0024 0029 g48 g50 0086 0092',
  rodilla: '0122 0127 0123 0130 0124 g12 g13 0155 0158',
  rodillaFrontal: '0138 0123 g09 0127 g12 0152 0161 g13 0158',
  zancada: '0115 0114 0137 0129 0128 0121 g08 g14 g33 0158',
  cadera: '0118 0099 0107 0100 g11 0103 0109 0105',
  cuadriceps: '0142 0143 0136 0155',
  isquios: '0117 0119 0120 0111',
  gluteo: 'g06 0112 0109 0156 g07 0111',
  gemelo: '0282 0279 0273 0281 0276 g34 0274 0275',
  biceps: '0211 0224 0212 0226 0253 0214 0261',
  bicepsAlterno: '0227 0216 0239 0236 0243 0220',
  triceps: '0205 0206 0181 0210 0193 0162 0188',
  tricepsAlterno: '0193 0207 0173 0166 0172 0204 0171',
  abdomen: '0288 0287 0291 0284 0295 0296',
  abdomenAlterno: 'g01 0021 0289 0292 0294 0291',
} as const
export type Slot = keyof typeof CANDIDATES

const HEAVY: Slot[] = ['press', 'pressInclinado', 'pressVertical', 'tironVertical', 'remo', 'rodilla', 'rodillaFrontal', 'cadera']

// Los ejercicios más importantes van primero: el nivel decide dónde se corta la lista.
const DAY_TYPES = {
  cuerpoA: ['rodilla', 'press', 'remo', 'lateral', 'abdomen', 'isquios', 'biceps'],
  cuerpoB: ['cadera', 'pressVertical', 'tironVertical', 'zancada', 'triceps', 'pressInclinado', 'gemelo'],
  cuerpoC: ['rodillaFrontal', 'pressInclinado', 'remo', 'gluteo', 'posterior', 'bicepsAlterno', 'abdomenAlterno'],
  torsoA: ['press', 'remo', 'pressVertical', 'tironVertical', 'biceps', 'triceps', 'lateral'],
  torsoB: ['pressInclinado', 'tironVertical', 'remo', 'lateral', 'bicepsAlterno', 'tricepsAlterno', 'posterior'],
  piernaA: ['rodilla', 'cadera', 'cuadriceps', 'isquios', 'gemelo', 'abdomen', 'gluteo'],
  piernaB: ['cadera', 'rodillaFrontal', 'zancada', 'isquios', 'gemelo', 'abdomenAlterno', 'gluteo'],
  empujeA: ['press', 'pressVertical', 'pressInclinado', 'lateral', 'triceps', 'tricepsAlterno', 'apertura'],
  empujeB: ['pressInclinado', 'press', 'lateral', 'apertura', 'tricepsAlterno', 'triceps', 'pressVertical'],
  tironA: ['tironVertical', 'remo', 'posterior', 'biceps', 'bicepsAlterno', 'remo', 'abdomen'],
  tironB: ['remo', 'tironVertical', 'posterior', 'bicepsAlterno', 'biceps', 'remo', 'abdomenAlterno'],
} satisfies Record<string, Slot[]>
type DayType = keyof typeof DAY_TYPES

function split({ days, goal, level }: GeneratorOptions): [name: string, type: DayType][] {
  if (days <= 2) return [['Cuerpo completo A', 'cuerpoA'], ['Cuerpo completo B', 'cuerpoB']]
  if (days === 3 && (level === 'principiante' || goal !== 'hipertrofia'))
    return [['Cuerpo completo A', 'cuerpoA'], ['Cuerpo completo B', 'cuerpoB'], ['Cuerpo completo C', 'cuerpoC']]
  if (days === 3) return [['Empuje', 'empujeA'], ['Tirón', 'tironA'], ['Pierna', 'piernaA']]
  if (days === 4) return [['Torso A', 'torsoA'], ['Pierna A', 'piernaA'], ['Torso B', 'torsoB'], ['Pierna B', 'piernaB']]
  if (days === 5)
    return [['Empuje', 'empujeA'], ['Tirón', 'tironA'], ['Pierna A', 'piernaA'], ['Torso', 'torsoB'], ['Pierna B', 'piernaB']]
  return [
    ['Empuje A', 'empujeA'], ['Tirón A', 'tironA'], ['Pierna A', 'piernaA'],
    ['Empuje B', 'empujeB'], ['Tirón B', 'tironB'], ['Pierna B', 'piernaB'],
  ]
}

/** Con poco material algunos huecos quedan vacíos: se completa el día con estos. */
const FILLERS: Slot[] = ['abdomen', 'abdomenAlterno', 'triceps', 'press']
const MIN_EXERCISES = 4

type Scheme = [sets: number, low: number, high: number, rest: number]
const SCHEMES: Record<Goal, { heavy: Scheme; light: Scheme }> = {
  fuerza: { heavy: [4, 3, 6, 180], light: [3, 8, 12, 90] },
  hipertrofia: { heavy: [4, 6, 10, 120], light: [3, 10, 15, 75] },
  perdida_grasa: { heavy: [3, 8, 12, 90], light: [3, 12, 15, 45] },
}
const EXERCISES_PER_DAY: Record<Level, number> = { principiante: 5, intermedio: 6, avanzado: 7 }

export const GOAL_LABEL: Record<Goal, string> = { fuerza: 'Ganar fuerza', hipertrofia: 'Ganar músculo', perdida_grasa: 'Perder grasa' }

type PickOptions = Pick<GeneratorOptions, 'goal' | 'level' | 'equipment'>

/** Ejercicios de un tipo que permiten el material y el nivel, del más al menos recomendable. */
export const candidatesFor = (slot: Slot, { level, equipment }: PickOptions): string[] =>
  CANDIDATES[slot].split(' ').filter((id) => {
    const needs = getExercise(id).equipment
    return (needs === 'corporal' || equipment.includes(needs)) && !(level === 'principiante' && HARD.has(id))
  })

/** Series, repeticiones y descanso según el objetivo. */
export function prescribe(id: string, slot: Slot, { goal, level }: PickOptions): RoutineExercise {
  const heavy = HEAVY.includes(slot)
  const [sets, low, high, rest] = heavy ? SCHEMES[goal].heavy : SCHEMES[goal].light
  // Sin peso, trabajar a 3-6 repeticiones no tiene sentido: se usa el rango ligero.
  const range: [number, number] =
    measureOf(id) === 'segundos'
      ? [20, 40]
      : getExercise(id).equipment === 'corporal' ? [Math.max(low, 8), Math.max(high, 15)] : [low, high]
  return newRoutineExercise(id, level === 'principiante' && heavy ? sets - 1 : sets, range, rest)
}

export function generateRoutine(options: GeneratorOptions): Routine {
  const { goal, level } = options
  const usedInRoutine = new Set<string>()

  const days = split(options).map(([name, type]) => {
    const today: RoutineExercise[] = []
    const main: Slot[] = DAY_TYPES[type]
    for (const [i, slot] of [...main, ...FILLERS].entries()) {
      if (today.length >= (i < main.length ? EXERCISES_PER_DAY[level] : MIN_EXERCISES)) break
      const available = candidatesFor(slot, options).filter((id) => !today.some((e) => e.exerciseId === id))
      // Mejor variar entre días; si no hay alternativa, se repite. Sin opciones, se omite.
      const id = available.find((id) => !usedInRoutine.has(id)) ?? available[0]
      if (!id) continue
      usedInRoutine.add(id)
      today.push(prescribe(id, slot, options))
    }
    return newDay(name, today)
  })

  return { name: `${GOAL_LABEL[goal]}, ${days.length} días`, createdAt: Date.now(), days }
}
