import type { Step } from '@/features/circuits/circuits'
import { getExercise, type Muscle } from '@/features/exercises/catalog'

export interface Stretch {
  name: string
  /** Una sola frase corta: también se dice en voz alta. */
  how: string
  /** Se hace con un lado y luego con el otro. */
  sides?: true
}

/** Los dibujos son public/exercises/sNN-1.svg y sNN-2.svg. */
export const STRETCHES: Record<string, Stretch> = {
  s01: { name: 'Parte delantera del muslo', how: 'Apóyate en la pared, agárrate un pie y acerca el talón al glúteo.', sides: true },
  s02: { name: 'Parte de atrás del muslo', how: 'Apoya un talón delante y échate hacia delante con la espalda recta.', sides: true },
  s03: { name: 'Gemelos', how: 'Manos en la pared y una pierna atrás, estirada y con el talón en el suelo.', sides: true },
  s04: { name: 'Cadera', how: 'Con una rodilla en el suelo, lleva la cadera hacia delante.', sides: true },
  s05: { name: 'Glúteos', how: 'Boca arriba, acércate una rodilla al pecho con las manos.', sides: true },
  s06: { name: 'Piernas y espalda', how: 'Siéntate con las piernas estiradas y lleva las manos hacia los pies.' },
  s07: { name: 'Espalda baja', how: 'De rodillas, siéntate en los talones y estira los brazos hacia delante.' },
  s08: { name: 'Abdomen', how: 'Boca abajo, apóyate en los antebrazos y levanta el pecho.' },
  s09: { name: 'Pecho', how: 'Junta las manos detrás de la espalda, súbelas un poco y abre el pecho.' },
  s10: { name: 'Hombros', how: 'Cruza un brazo por delante del pecho y sujétalo con el otro.', sides: true },
  s11: { name: 'Tríceps', how: 'Lleva una mano detrás de la cabeza y empuja el codo con la otra.', sides: true },
  s12: { name: 'Costado', how: 'Levanta un brazo e inclínate hacia el lado contrario.', sides: true },
  s13: { name: 'Espalda', how: 'Manos en la pared, da un paso atrás y baja el pecho entre los brazos.' },
  s14: { name: 'Parte interior del muslo', how: 'Abre las piernas y dobla solo una rodilla, con la otra pierna estirada.', sides: true },
  s15: { name: 'Cuello', how: 'Inclina la cabeza hacia un hombro y ayuda con la mano, sin tirar.', sides: true },
}

export interface StretchRoutine {
  id: string
  name: string
  summary: string
  stretches: string[]
}

export const STRETCH_ROUTINES: StretchRoutine[] = [
  { id: 'completo', name: 'Estirar todo el cuerpo', summary: 'Lo principal, de pies a cabeza', stretches: ['s03', 's01', 's02', 's13', 's09', 's10', 's07'] },
  { id: 'piernas', name: 'Estirar piernas', summary: 'Después de entrenar pierna o correr', stretches: ['s01', 's02', 's03', 's14', 's04', 's05'] },
  { id: 'torso', name: 'Estirar pecho, espalda y brazos', summary: 'Después de entrenar la parte de arriba', stretches: ['s13', 's09', 's10', 's11', 's12', 's07', 's08'] },
  { id: 'cuello', name: 'Aliviar cuello y espalda', summary: 'Para cuando llevas mucho rato sentado', stretches: ['s15', 's10', 's09', 's13', 's07'] },
]

const HOLD = 30
const HOLD_SIDE = 20

/** Alterna, como los circuitos, un rato para colocarse y otro para aguantar. */
export const stretchSteps = ({ stretches }: StretchRoutine): Step[] =>
  stretches.flatMap((exerciseId, i): Step[] => {
    const number = i + 1
    const ready: Step = i === 0 ? { kind: 'preparacion', seconds: 10, exerciseId, number } : { kind: 'descanso', seconds: 8, exerciseId, number }
    if (!STRETCHES[exerciseId]!.sides) return [ready, { kind: 'trabajo', seconds: HOLD, exerciseId, number }]
    return [
      { ...ready, side: 1 },
      { kind: 'trabajo', seconds: HOLD_SIDE, exerciseId, number, side: 1 },
      { kind: 'descanso', seconds: 5, exerciseId, number, side: 2 },
      { kind: 'trabajo', seconds: HOLD_SIDE, exerciseId, number, side: 2 },
    ]
  })

const LEGS = new Set<Muscle>(['cuadriceps', 'isquios', 'gluteos', 'gemelos', 'cardio'])

/** La rutina que mejor va después de hacer esos ejercicios. */
export function stretchAfter(exerciseIds: string[]): StretchRoutine {
  const legs = exerciseIds.filter((id) => LEGS.has(getExercise(id).primary)).length / exerciseIds.length
  const id = legs >= 0.75 ? 'piernas' : legs <= 0.25 ? 'torso' : 'completo'
  return STRETCH_ROUTINES.find((r) => r.id === id)!
}
