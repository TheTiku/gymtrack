import { describe, expect, it } from 'vitest'
import { importCsv } from '@/features/backup/tables'
import { bodyProblem } from '@/features/body/model'
import { bodyDataProblem, heightInCm } from '@/features/diet/calculator'
import { isPastDay } from '@/lib/time'

describe('valores imposibles', () => {
  it('no admite días futuros, a medio escribir ni vacíos', () => {
    const now = new Date(2026, 11, 25, 9).getTime()
    expect(['2026-12-25', '2000-01-01', '2024-02-29'].map((d) => isPastDay(d, now))).toEqual([true, true, true])
    expect(['2026-12-26', '0002-12-25', '1999-12-31', ''].map((d) => isPastDay(d, now))).toEqual([false, false, false, false])
  })

  it('avisa de un peso o una medida que no puede ser', () => {
    expect(bodyProblem({ peso: 72.5, cintura: 84 }, 'kg')).toBeNull()
    expect(bodyProblem({ peso: 0.5 }, 'kg')).toBe('Revisa este dato: peso, 0,5\u00a0kg.')
    expect(bodyProblem({ peso: 80, cintura: 999 }, 'kg')).toBe('Revisa este dato: cintura, 999 cm.')
  })

  it('entiende la altura en metros', () => {
    expect([1.75, 1.8, 2.05, 175, 17, 1, 2].map(heightInCm)).toEqual([175, 180, 205, 175, 17, 1, 2])
  })

  it('dice qué dato de la calculadora hay que revisar', () => {
    expect(bodyDataProblem(30, 175, 80)).toBeNull()
    expect(bodyDataProblem(30, null, 80)).toMatch(/Completa/)
    expect(bodyDataProblem(15, null, null)).toMatch(/adultos/)
    expect(bodyDataProblem(5, 175, 80)).toMatch(/edad/)
    expect(bodyDataProblem(30, 17, 80)).toMatch(/altura/)
    expect(bodyDataProblem(30, 175, 8)).toMatch(/peso/)
  })
})

describe('archivos con valores imposibles', () => {
  it('salta las filas con fechas o pesos que no pueden ser', () => {
    const csv = 'fecha;peso_kg\n0002-12-01;80\n2099-01-01;80\n2025-05-01;0,5\n2025-05-02;80'
    const { incoming, skippedRows } = importCsv(csv, { workouts: [], body: [] })
    expect(incoming.body_entries).toEqual([{ id: '2025-05-02', data: { peso: 80 } }])
    expect(skippedRows).toBe(3)
  })
})
