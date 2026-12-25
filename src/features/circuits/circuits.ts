/** Ejercicios seguidos por tiempo, sin material. */
export interface Circuit {
  id: string
  name: string
  summary: string
  /** Segundos de trabajo y de descanso. */
  work: number
  rest: number
  rounds: number
  exercises: string[]
}

export const CIRCUITS: Circuit[] = [
  {
    id: 'suave',
    name: 'Suave para empezar',
    summary: 'Sin saltos y con calma',
    work: 30, rest: 20, rounds: 2,
    exercises: ['g13', 'g23', '0109', 'g26', 'g34', 'g27'],
  },
  {
    id: 'ocho',
    name: 'Cuerpo entero en 8 minutos',
    summary: 'Un poco de todo, con una silla',
    work: 30, rest: 10, rounds: 1,
    exercises: ['g29', 'g15', '0077', '0291', 'g33', 'g13', '0162', 'g01', 'g30', 'g14', 'g03', '0113'],
  },
  {
    id: 'abdomen',
    name: 'Abdomen',
    summary: 'En el suelo, sin material',
    work: 30, rest: 15, rounds: 2,
    exercises: ['0291', 'g01', '0284', 'g27', '0021', '0113'],
  },
  {
    id: 'pierna',
    name: 'Piernas y glúteos',
    summary: 'Sin saltos',
    work: 40, rest: 20, rounds: 2,
    exercises: ['g13', '0109', 'g14', 'g36', 'g34', 'g15'],
  },
  {
    id: 'intenso',
    name: 'Sudar en poco tiempo',
    summary: 'Con saltos, para cuando ya tienes costumbre',
    work: 30, rest: 15, rounds: 3,
    exercises: ['g29', 'g04', 'g32', 'g30', 'g05'],
  },
]

/** Se hacen con un lado y luego con el otro. */
export const SIDES = new Set(['0113', 'g36'])

export interface Step {
  kind: 'preparacion' | 'trabajo' | 'descanso'
  seconds: number
  /** El que se hace o, si se descansa, el que viene. */
  exerciseId: string
  /** Número de ejercicio dentro del total, desde 1. */
  number: number
  /** Solo si se hace primero con un lado y luego con el otro. */
  side?: 1 | 2
}

const GET_READY = 10

export function stepsOf({ exercises, rounds, work, rest }: Circuit): Step[] {
  const all = Array.from({ length: rounds }, () => exercises).flat()
  return all.flatMap((exerciseId, i): Step[] => [
    i === 0 ? { kind: 'preparacion', seconds: GET_READY, exerciseId, number: 1 } : { kind: 'descanso', seconds: rest, exerciseId, number: i + 1 },
    { kind: 'trabajo', seconds: work, exerciseId, number: i + 1 },
  ])
}

export const minutesIn = (steps: Step[]) => Math.round(steps.reduce((sum, s) => sum + s.seconds, 0) / 60)
export const minutesOf = (circuit: Circuit) => minutesIn(stepsOf(circuit))

/** Paso en el que se está y cuándo acaba. */
export interface Position {
  index: number
  endsAt: number
}

/** Pasa los pasos que ya han terminado; el índice llega a `steps.length` al acabar. */
export function advance({ index, endsAt }: Position, steps: Step[], now: number): Position {
  while (index < steps.length && now >= endsAt) {
    index++
    endsAt += (steps[index]?.seconds ?? 0) * 1000
  }
  return { index, endsAt }
}
