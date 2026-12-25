import { expect, it } from 'vitest'
import { contrast, isHexColor, readableOn, textOn } from '@/lib/color'

const SAMPLES = ['#C6F135', '#000000', '#ffffff', '#0000ff', '#ff0000', '#777777', '#202024', '#e9e9e6']

it('calcula el contraste WCAG', () => {
  expect(contrast('#000000', '#ffffff')).toBeCloseTo(21)
  expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
})

it('cualquier acento es legible, como fondo y como texto, en ambos temas', () => {
  for (const hex of SAMPLES) {
    expect(contrast(textOn(hex), hex)).toBeGreaterThanOrEqual(4.4)
    for (const bg of ['#202024', '#e3e3df']) {
      expect(contrast(readableOn(hex, bg), bg)).toBeGreaterThanOrEqual(4.5)
      expect(contrast(readableOn(hex, bg, 3), bg)).toBeGreaterThanOrEqual(3)
    }
  }
})

it('no altera un acento que ya se lee bien', () => {
  expect(readableOn('#C6F135', '#202024')).toBe('#c6f135')
})

it('rechaza colores que no son hexadecimales completos', () => {
  expect(isHexColor('#C6F135')).toBe(true)
  for (const bad of ['#fff', 'red', '', null, '#C6F135;x']) expect(isHexColor(bad)).toBe(false)
})
