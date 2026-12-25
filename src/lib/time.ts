import { useEffect, useState } from 'react'

const pad = (n: number) => String(n).padStart(2, '0')

/** 75 → "1:15"; 3675 → "1:01:15" */
export function clock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor(s / 60) % 60
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`
}

/** 4500000 ms → "1 h 15 min" */
export function duration(ms: number) {
  const minutes = Math.max(1, Math.round(ms / 60_000))
  const h = Math.floor(minutes / 60)
  return [h && `${h} h`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(' ')
}

/** Clave local YYYY-MM-DD de un día. */
export function dayKey(at: number | Date) {
  const d = new Date(at)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Primer día que se puede elegir: evita años a medio escribir, como el 0002. */
export const FIRST_DAY = '2000-01-01'
/** Si se puede apuntar algo en ese día: existe, no es futuro y su año tiene sentido. */
export const isPastDay = (day: string, now = Date.now()) => day >= FIRST_DAY && day <= dayKey(now)
export const DAY_PROBLEM = 'Revisa el día: no puede ser futuro ni anterior al año 2000.'

/** Los siete días de la semana (de lunes a domingo) que contiene la fecha. */
export function weekDays(at: Date): Date[] {
  const monday = at.getDate() - ((at.getDay() + 6) % 7)
  return Array.from({ length: 7 }, (_, i) => new Date(at.getFullYear(), at.getMonth(), monday + i))
}

/** Semanas completas que cubren un mes, para pintar el calendario. */
export function monthGrid(year: number, month: number): Date[] {
  const first = weekDays(new Date(year, month, 1))[0]!
  const last = weekDays(new Date(year, month + 1, 0))[6]!
  const days: Date[] = []
  for (let d = first; d <= last; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) days.push(d)
  return days
}

/** Hora actual, actualizada cada `every` ms. Se calcula con el reloj: no se desvía en segundo plano. */
export function useNow(every = 1000) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), every)
    return () => clearInterval(timer)
  }, [every])
  return now
}

/** Lunes de la semana, como clave YYYY-MM-DD. */
export const weekKey = (at: number | Date) => dayKey(weekDays(new Date(at))[0]!)

/** Misma hora local n semanas después (o antes), aunque cambie la hora oficial. */
export function addWeeks(at: number | Date, weeks: number) {
  const d = new Date(at)
  d.setDate(d.getDate() + weeks * 7)
  return d
}

export const shortDate = (at: number) => {
  const sameYear = new Date(at).getFullYear() === new Date().getFullYear()
  return new Date(at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', ...(!sameYear && { year: 'numeric' }) })
}
