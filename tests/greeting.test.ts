import { expect, it } from 'vitest'
import { greeting } from '@/features/home/greeting'

const at = (hour: number, day = 10) => new Date(2026, 0, day, hour)
const none = { current: 0, best: 0, trainedThisWeek: false }

it('saluda según la hora', () => {
  expect(greeting('Ana', none, at(6)).title).toBe('Buenos días, Ana')
  expect(greeting('Ana', none, at(13)).title).toBe('Buenas tardes, Ana')
  expect(greeting('Ana', none, at(21)).title).toBe('Buenas noches, Ana')
  expect(greeting('Ana', none, at(2)).title).toBe('Buenas noches, Ana')
})

it('sin nombre no deja una coma suelta', () => {
  expect(greeting('', none, at(9)).title).toBe('Buenos días')
})

it('con racha, la menciona en días alternos', () => {
  const streak = { current: 4, best: 4, trainedThisWeek: true }
  expect(greeting('', streak, at(9)).phrase).toContain('4 semanas')
  expect(greeting('', { ...streak, trainedThisWeek: false }, at(9)).phrase).toContain('serán 5')
  expect(greeting('', streak, at(9, 11)).phrase).not.toContain('semana')
  expect(greeting('', { ...streak, current: 1 }, at(9)).phrase).not.toContain('1 semana')
})
