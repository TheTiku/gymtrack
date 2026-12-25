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
  kettlebell: { other: 8, hombros: 4 },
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
  '0285': null,
  '0045': 10, // pullover
  '0064': 10,
  '0131': 10, // sentadilla lateral
  '0132': 10, // a una pierna
  '0190': EMPTY_BAR, // press con agarre invertido
  '0259': 10, // peso muerto con curl
  '0278': 10, // balanceo de gemelos
  g40: 5, // elevaciones frontales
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
  g09: 8, // sentadilla goblet
  g17: 4,
  g18: 4,
  g44: 8, // paseo del granjero
  '0194': 4, // una mancuerna con las dos manos
  '0198': 4,
  // Polea
  '0092': 10, // jalón con brazos rectos
  '0034': 2.5, // rotación de hombro
  '0166': 5, // a una mano
  '0247': 5,
  '0176': 5,
  '0199': 5,
  '0238': 5,
  g42: 10, // tirón de cadera
  g43: 5, // press Pallof
  // Máquina
  '0078': EMPTY_BAR, // multipower
  '0081': EMPTY_BAR,
  '0195': EMPTY_BAR,
  '0100': EMPTY_BAR,
  '0124': EMPTY_BAR,
  '0013': EMPTY_BAR,
  '0022': EMPTY_BAR,
  '0041': EMPTY_BAR,
  '0102': EMPTY_BAR,
  '0126': EMPTY_BAR,
  '0280': EMPTY_BAR,
  g19: 5, // press de hombros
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
