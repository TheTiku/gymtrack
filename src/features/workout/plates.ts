import type { Units } from '@/features/profile/profile'

/** Discos habituales de un gimnasio, de mayor a menor. */
const PLATES: Record<Units, number[]> = {
  kg: [25, 20, 15, 10, 5, 2.5, 1.25],
  lb: [45, 35, 25, 10, 5, 2.5],
}
export const BARS: Record<Units, number[]> = { kg: [20, 15, 10, 5], lb: [45, 35, 25, 15] }

const EZ_CURL = '0226'
export const defaultBar = (exerciseId: string, units: Units) => BARS[units][exerciseId === EZ_CURL ? 2 : 0]!

export interface Loading {
  /** Discos de un lado, del más grande al más pequeño. */
  side: number[]
  /** Lo que falta en total porque no hay discos tan pequeños. */
  missing: number
}

/** Discos por lado para un peso total, barra incluida. null si pesa menos que la barra. */
export function platesFor(total: number, bar: number, units: Units): Loading | null {
  // En centésimas, para no arrastrar errores de decimales.
  let left = Math.round((total - bar) * 50)
  if (left < 0) return null
  const side: number[] = []
  for (const plate of PLATES[units])
    while (left >= plate * 100) {
      side.push(plate)
      left -= plate * 100
    }
  return { side, missing: left / 50 }
}
