import { describe, expect, it } from 'vitest'
import { EXERCISES, measureOf } from '@/features/exercises/catalog'
import { generateRoutine } from '@/features/routines/generator'
import { formatSets } from '@/features/routines/model'
import { usualLevel, usualPlace } from '@/features/routines/usual'

const timed = EXERCISES.find((e) => measureOf(e.id) === 'segundos')!.id
const lifted = EXERCISES.find((e) => measureOf(e.id) === 'reps')!.id

describe('lo que ya se sabe de quien entrena', () => {
  it('deduce el material de sus rutinas', () => {
    const routine = (equipment: Parameters<typeof generateRoutine>[0]['equipment']) =>
      generateRoutine({ goal: 'hipertrofia', days: 3, level: 'principiante', equipment })
    expect(usualPlace([])).toBe('gimnasio')
    expect(usualPlace([routine(['barra', 'mancuernas', 'polea', 'maquina'])])).toBe('gimnasio')
    expect(usualPlace([routine(['mancuernas'])])).toBe('casa')
    expect(usualPlace([routine([])])).toBe('nada')
  })
  it('sube el nivel con los entrenos', () => {
    expect([usualLevel(undefined, 0), usualLevel(false, 30), usualLevel(true, 0)]).toEqual(['principiante', 'intermedio', 'avanzado'])
  })
  it('solo dice la unidad cuando no son repeticiones', () => {
    expect(formatSets({ exerciseId: lifted, sets: 3, repRange: [6, 10] })).toBe('3 series de 6 a 10')
    expect(formatSets({ exerciseId: lifted, sets: 1, repRange: [8, 8] })).toBe('1 serie de 8')
    expect(formatSets({ exerciseId: timed, sets: 3, repRange: [20, 40] })).toBe('3 series de 20 a 40 segundos')
  })
})
