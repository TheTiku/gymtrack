import { newDay, newRoutineExercise, type Routine } from './model'

export interface Template {
  id: string
  name: string
  summary: string
  days: [name: string, exercises: string][]
}

// Cada ejercicio: id, series, repeticiones y descanso en segundos.
export const TEMPLATES: Template[] = [
  {
    id: 'ppl',
    name: 'Push Pull Legs',
    summary: 'Empuje, tirón y pierna. Haz el ciclo una vez por semana, o dos si entrenas 6 días.',
    days: [
      ['Empuje', '0042 4 6-10 120, 0080 3 8-12 90, 0004 3 8-12 90, 0018 3 12-15 60, 0206 3 10-15 60, 0193 3 10-12 60'],
      ['Tirón', '0087 4 6-10 120, 0026 4 8-12 120, 0025 3 10-12 90, 0032 3 12-15 60, 0211 3 8-12 60, 0227 3 10-12 60'],
      ['Pierna', '0122 4 6-10 150, 0118 3 8-12 120, 0127 3 10-15 90, 0117 3 10-15 60, 0282 4 10-15 60, 0287 3 12-15 45'],
    ],
  },
  {
    id: 'full-body',
    name: 'Full Body',
    summary: 'Todo el cuerpo en cada sesión. Tres días por semana, con descanso entre ellos.',
    days: [
      ['Día A', '0122 3 6-10 150, 0042 3 6-10 120, 0025 3 8-12 90, 0018 3 12-15 60, 0287 3 12-15 45'],
      ['Día B', '0118 3 8-10 120, 0004 3 8-12 90, 0098 3 8-12 90, 0127 3 10-15 90, 0211 3 10-12 60'],
      ['Día C', '0115 3 8-12 90, 0080 3 8-12 90, 0024 3 8-12 90, 0117 3 10-15 60, 0205 3 10-15 60'],
    ],
  },
  {
    id: 'torso-pierna',
    name: 'Torso / Pierna',
    summary: 'Cuatro días con volumen moderado, pensada para ganar músculo.',
    days: [
      ['Torso A', '0042 4 8-12 120, 0025 4 8-12 90, 0031 3 8-12 90, 0098 3 10-12 90, 0224 3 10-12 60, 0205 3 10-15 60'],
      ['Pierna A', '0122 4 8-12 120, 0117 4 10-12 90, 0127 3 10-15 90, 0282 4 10-15 60, 0291 3 15-20 45'],
      ['Torso B', '0080 4 8-12 90, 0024 4 8-12 90, 0018 4 12-15 60, 0048 3 12-15 60, 0227 3 10-12 60, 0206 3 10-15 60'],
      ['Pierna B', '0118 4 8-12 120, 0123 3 8-12 120, 0142 3 12-15 60, 0119 3 12-15 60, 0279 4 12-15 60'],
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / Lower',
    summary: 'Cuatro días: dos de fuerza con pesos altos y dos de más repeticiones.',
    days: [
      ['Upper fuerza', '0042 5 3-5 180, 0026 5 4-6 180, 0004 3 5-8 150, 0087 3 5-8 150, 0049 3 6-8 120'],
      ['Lower fuerza', '0122 5 3-5 180, 0099 3 3-5 180, 0127 3 6-10 150, 0282 4 8-10 90'],
      ['Upper volumen', '0080 4 8-12 90, 0098 4 8-12 90, 0018 4 12-15 60, 0032 3 12-15 60, 0226 3 10-12 60, 0206 3 10-15 60'],
      ['Lower volumen', '0138 4 8-10 120, 0118 3 8-12 120, 0142 3 12-15 60, 0117 3 10-15 60, 0279 4 12-15 60, 0288 3 12-15 45'],
    ],
  },
]

export const routineFromTemplate = ({ name, days }: Template): Routine => ({
  name,
  createdAt: Date.now(),
  days: days.map(([dayName, exercises]) =>
    newDay(
      dayName,
      exercises.split(', ').map((text) => {
        const [id, sets, reps, rest] = text.split(' ') as [string, string, string, string]
        return newRoutineExercise(id, Number(sets), reps.split('-').map(Number) as [number, number], Number(rest))
      }),
    ),
  ),
})
