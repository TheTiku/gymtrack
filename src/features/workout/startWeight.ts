import { EXERCISES, isUnloaded, type Equipment, type Exercise, type Muscle } from '@/features/exercises/catalog'
import type { Units } from '@/features/profile/profile'
import { fromKg } from '@/lib/units'

type Loaded = Exclude<Equipment, 'corporal' | 'banda' | 'fitball'>

/** La barra olímpica, o la guiada del multipower, sin discos. */
const EMPTY_BAR = 20

// Pesos prudentes en kg para alguien que empieza: mejor quedarse corto y subir en la serie siguiente.
const BY_MUSCLE: Record<Loaded, { other: number } & Partial<Record<Muscle, number>>> = {
  barra: { other: EMPTY_BAR, hombros: 10, biceps: 10, triceps: 10 },
  mancuernas: { other: 4, pecho: 4, espalda: 8, lumbar: 8, trapecio: 8, gemelos: 8, hombros: 2, triceps: 2, antebrazos: 2 },
  polea: { other: 5, espalda: 20, trapecio: 20, biceps: 10, triceps: 10, abdomen: 10 },
  maquina: { other: 10, gluteos: 20, aductores: 20 },
}

/** Los que se apartan de su grupo. Null: el peso no orienta. */
const BY_EXERCISE: Record<string, number | null> = {
  // Barra
  '0049': EMPTY_BAR, // press de banca cerrado
  '0101': 10, // buenos días
  '0114': 10, // zancadas
  '0128': 10,
  '0134': 10, // subidas al banco
  '0151': 10, // sentadilla de arranque
  '0286': null, // la barra hace de rueda
  // Mancuernas
  '0055': 6, // press de pecho
  '0080': 6,
  '0052': 6,
  '0059': 6,
  '0068': 6,
  '0079': 6, // pullover
  '0038': 4, // press de hombro
  '0031': 4,
  '0152': 8, // sentadilla sumo
  // Polea
  '0092': 10, // jalón con brazos rectos
  '0034': 2.5, // rotación de hombro
  '0166': 5, // a una mano
  '0247': 5,
  // Máquina
  '0078': EMPTY_BAR, // multipower
  '0081': EMPTY_BAR,
  '0195': EMPTY_BAR,
  '0100': EMPTY_BAR,
  '0124': EMPTY_BAR,
  '0127': 40, // prensa
  '0143': 30,
  '0273': 30, // gemelos en prensa
  '0282': 20,
  '0236': 5, // curl
  '0253': 5,
}

/** Peso con el que probar un ejercicio que nunca se ha hecho, en las unidades del usuario. */
export function startWeight(exercise: Exercise, units: Units): number | null {
  // Un ejercicio de una versión más nueva no está en el catálogo: no se sabe qué es.
  if (isUnloaded(exercise) || !EXERCISES.includes(exercise)) return null
  const byMuscle = BY_MUSCLE[exercise.equipment as Loaded]
  const own = BY_EXERCISE[exercise.id]
  const kg = own === undefined ? (byMuscle[exercise.primary] ?? byMuscle.other) : own
  if (kg === null || units === 'kg') return kg
  return Math.max(5, Math.round(fromKg(kg, units) / 5) * 5)
}

export function startWeightText(exercise: Exercise, units: Units): string | null {
  const weight = startWeight(exercise, units)
  if (weight === null) return null
  const amount = `${String(weight).replace('.', ',')} ${units}`
  const smith = exercise.name.includes('multipower')
  const how =
    startWeight(exercise, 'kg') === EMPTY_BAR && (exercise.equipment === 'barra' || smith)
      ? `la barra sola (unos ${amount})`
      : exercise.equipment === 'barra'
        ? `una barra ligera (unos ${amount})`
        : exercise.equipment === 'mancuernas'
          ? `${amount} por mancuerna`
          : amount
  return `¿Dudas con el peso? Empieza con ${how} y sube si te resulta fácil.`
}
