import type { Goal } from '@/features/profile/profile'
import type { Equipment } from '@/features/exercises/catalog'
import type { Level } from '@/features/routines/generator'

export type Place = 'gimnasio' | 'casa' | 'nada'

export const PLACE_EQUIPMENT: Record<Place, Equipment[]> = {
  gimnasio: ['barra', 'mancuernas', 'polea', 'maquina'],
  casa: ['mancuernas'],
  nada: [],
}

export interface Answers {
  name: string
  goal: Goal
  level: Level
  place: Place
  days: number
}

/** Lo que guarda el historial en cada pregunta. */
export interface OnboardingState {
  step: number
  answers: Answers
}

/** Pregunta en la que está el historial ahora mismo; el router la guarda en `usr`. */
export const currentStep = () => (window.history.state?.usr as OnboardingState | null | undefined)?.step ?? 1

/** Las preguntas se contestan antes de tener cuenta: se guardan aquí hasta que la haya. */
const KEY = 'gymtrack-answers'

/** `skipped`: no quiso contestar, así que tampoco se le vuelve a preguntar al entrar. */
export type SavedAnswers = Answers | { skipped: true }

export const saveAnswers = (answers: SavedAnswers) => localStorage.setItem(KEY, JSON.stringify(answers))
export const clearAnswers = () => localStorage.removeItem(KEY)

export function readAnswers(): SavedAnswers | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null') as SavedAnswers | null
  } catch {
    return null
  }
}
