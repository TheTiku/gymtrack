import type { Units } from '@/features/profile/profile'

// Los pesos se guardan siempre en kg; solo se convierten al mostrarlos o escribirlos.
const LB_PER_KG = 2.2046226218

export const fromKg = (kg: number, units: Units) =>
  units === 'kg' ? Math.round(kg * 100) / 100 : Math.round(kg * LB_PER_KG * 10) / 10
export const toKg = (value: number, units: Units) => (units === 'kg' ? value : value / LB_PER_KG)

export const formatNumber = (value: number) => value.toLocaleString('es-ES', { maximumFractionDigits: 2 })
/** Con espacio que no se parte: el número y su unidad van siempre en la misma línea. */
export const formatWeight = (kg: number, units: Units) => `${formatNumber(fromKg(kg, units))}\u00a0${units}`
/** Para totales grandes, donde los decimales sobran. */
export const formatVolume = (kg: number, units: Units) => `${Math.round(fromKg(kg, units)).toLocaleString('es-ES')}\u00a0${units}`

/** Acepta coma o punto decimal. Devuelve null si no es un número válido. */
export function parseNumber(text: string): number | null {
  const clean = text.trim().replace(',', '.')
  return /^\d+(\.\d*)?$|^\.\d+$/.test(clean) ? Number(clean) : null
}
