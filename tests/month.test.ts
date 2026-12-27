import { describe, expect, it } from 'vitest'
import { improvementText, monthName, monthSummary, previousMonth } from '@/features/progress/month'
import { newEntry, newSet } from '@/features/workout/edits'
import type { Workout } from '@/features/workout/model'

type Done = [exerciseId: string, weight: number | null, reps: number]
const w = (date: string, sets: Done[], extra: Partial<Workout> = {}): Workout => {
  const startedAt = new Date(`${date}T18:00`).getTime()
  return {
    name: '', startedAt, endedAt: startedAt + 3_600_000,
    exercises: sets.map(([id, weight, reps]) => ({ ...newEntry(id, 60, 1), sets: [{ ...newSet(), weight, reps, done: true }] })),
    ...extra,
  }
}
const texts = (month: string, ...oldestFirst: Workout[]) =>
  monthSummary(oldestFirst.toReversed(), month)?.improvements.map((i) => improvementText(i, 'kg'))

describe('resumen del mes', () => {
  it('suma solo lo del mes y compara con el anterior', () => {
    const list = [w('2026-11-30', [['0042', 50, 10]]), w('2026-12-01', [['0042', 50, 10]]), w('2026-12-31', [['0042', 50, 10]]), w('2027-01-01', [])]
    expect(monthSummary(list.toReversed(), '2026-12')).toMatchObject({ workouts: 2, ms: 7_200_000, volume: 1000, improvements: [], moreThanBefore: 1 })
    expect(monthSummary(list.toReversed(), '2027-01')?.moreThanBefore).toBeNull()
    expect(monthSummary(list, '2026-10')).toBeNull()
  })
  it('compara con lo mejor de antes, no con lo último ni con lo que vino después', () => {
    const past = [w('2026-10-01', [['0042', 60, 8]]), w('2026-11-20', [['0042', 50, 8]])]
    expect(texts('2026-12', ...past, w('2026-12-05', [['0042', 57.5, 8]]))).toEqual([])
    expect(texts('2026-12', ...past, w('2026-12-05', [['0042', 62.5, 5]]), w('2027-01-05', [['0042', 80, 5]]))).toEqual(['De 60 a 62,5\u00a0kg'])
    expect(texts('2026-12', ...past, w('2026-12-05', [['0042', 60, 10]]))).toEqual(['De 8 a 10 repeticiones con 60\u00a0kg'])
  })
  it('un ejercicio nuevo se compara con su primer día', () => {
    expect(monthSummary([w('2026-12-01', [['0042', 40, 8]])], '2026-12')).toMatchObject({ improvements: [], comparable: false })
    expect(texts('2026-12', w('2026-12-01', [['0042', 40, 8]]), w('2026-12-08', [['0042', 45, 8]]))).toEqual(['De 40 a 45\u00a0kg'])
  })
  it('sin peso cuentan las repeticiones o el tiempo, y olvidar apuntar el peso no es mejorar', () => {
    expect(texts('2026-12', w('2026-11-01', [['g13', null, 10]]), w('2026-12-01', [['g13', null, 14]]))).toEqual(['De 10 a 14 repeticiones'])
    expect(texts('2026-12', w('2026-11-01', [['g13', null, 10]]), w('2026-12-01', [['g13', 5, 8]]))).toEqual(['Ahora con 5\u00a0kg extra'])
    expect(texts('2026-12', w('2026-11-01', [['0042', null, 10]]), w('2026-12-01', [['0042', 50, 8]]))).toEqual([])
  })
  it('las semanas suaves suman entrenos, pero no sirven de referencia', () => {
    const list = [w('2026-12-01', [['0042', 40, 8]], { light: true }), w('2026-12-08', [['0042', 50, 8]])]
    expect(monthSummary(list.toReversed(), '2026-12')).toMatchObject({ workouts: 2, improvements: [] })
  })
  it('primero, lo que más ha mejorado', () => {
    const list = [w('2026-11-01', [['0042', 100, 5], ['0055', 10, 8]]), w('2026-12-01', [['0042', 102.5, 5], ['0055', 14, 8]])]
    expect(texts('2026-12', ...list)).toEqual(['De 10 a 14\u00a0kg', 'De 100 a 102,5\u00a0kg'])
  })
  it('nombra los meses', () => {
    const now = new Date('2026-12-25').getTime()
    expect(previousMonth('2026-01')).toBe('2025-12')
    expect(monthName('2026-11', now)).toBe('noviembre')
    expect(monthName('2025-12', now)).toBe('diciembre de 2025')
  })
})
