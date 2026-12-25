type RGB = [number, number, number]

export const isHexColor = (value: unknown): value is string =>
  typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

const toRgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB
const toHex = (rgb: RGB) => '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')

function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as RGB
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Contraste WCAG entre dos colores (de 1 a 21). */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** Texto casi negro o blanco: el que mejor se lea sobre el color dado. */
export const textOn = (hex: string) =>
  contrast(hex, '#0a0a0b') >= contrast(hex, '#ffffff') ? '#0a0a0b' : '#ffffff'

/** Aclara u oscurece el color lo justo para leerse sobre el fondo: 4,5:1 un texto, 3:1 una barra o una línea. */
export function readableOn(hex: string, background: string, minimum = 4.5) {
  const target = toRgb(luminance(background) < 0.18 ? '#ffffff' : '#000000')
  const from = toRgb(hex)
  for (let mix = 0; mix <= 1; mix += 0.05) {
    const candidate = toHex(from.map((c, i) => c + (target[i]! - c) * mix) as RGB)
    if (contrast(candidate, background) >= minimum) return candidate
  }
  return toHex(target)
}
