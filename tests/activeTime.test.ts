import { describe, expect, it } from 'vitest'
import { circuitEnd, idleTime, workedTime } from '@/features/workout/activeTime'

const MIN = 60_000
const start = new Date(2026, 11, 25, 18).getTime()
const at = (minutes: number) => start + minutes * MIN
const draft = (activeAt?: number, idle?: number) => ({ workout: { startedAt: start }, activeAt, idle })

describe('entreno olvidado', () => {
  it('cuenta entero un entreno normal, con ratos largos entre series', () => {
    expect(workedTime(draft(at(50)), at(55))).toBe(55 * MIN)
    expect(workedTime(draft(at(10)), at(99))).toBe(99 * MIN)
  })

  it('no cuenta las horas abierto sin tocar nada', () => {
    expect(workedTime(draft(at(50)), at(50 + 19 * 60))).toBe(55 * MIN)
  })

  it('al retomarlo sigue sin contar el hueco', () => {
    const next = at(50 + 19 * 60)
    const idle = idleTime(draft(at(50)), next)
    expect(workedTime(draft(next, idle), next + 10 * MIN)).toBe(65 * MIN)
    // Y si se olvida otra vez, se suman los dos huecos.
    expect(workedTime(draft(next, idle), next + 300 * MIN)).toBe(60 * MIN)
  })

  it('un entreno empezado con la versión anterior cuenta como mucho una hora larga', () => {
    expect(workedTime(draft(), at(40))).toBe(40 * MIN)
    expect(workedTime(draft(), at(20 * 60))).toBe(65 * MIN)
  })

  it('un circuito que se quedó de fondo cuenta lo que dura', () => {
    expect(circuitEnd(start, 600, at(14))).toBe(at(14))
    expect(circuitEnd(start, 600, at(400))).toBe(at(10))
  })
})
