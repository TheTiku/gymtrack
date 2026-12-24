/** Marcas redondas (1, 2, 2,5 o 5 por potencia de 10) que cubren el rango con unos tres tramos. */
export function niceTicks(min: number, max: number): number[] {
  if (min === max) {
    const margin = Math.abs(min) * 0.05 || 1
    return niceTicks(Math.max(0, min - margin), max + margin)
  }
  const rough = (max - min) / 3
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough * 0.999)!
  const first = Math.floor(min / step + 1e-9)
  const last = Math.ceil(max / step - 1e-9)
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)))
}
