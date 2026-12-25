import { expect, it } from 'vitest'
import { greeting } from '@/features/home/greeting'

const at = (hour: number) => new Date(2026, 0, 10, hour)

it('saluda según la hora', () => {
  expect(greeting('Ana', at(6))).toBe('Buenos días, Ana')
  expect(greeting('Ana', at(13))).toBe('Buenas tardes, Ana')
  expect(greeting('Ana', at(21))).toBe('Buenas noches, Ana')
  expect(greeting('Ana', at(2))).toBe('Buenas noches, Ana')
})

it('sin nombre no deja una coma suelta', () => {
  expect(greeting('', at(9))).toBe('Buenos días')
})
