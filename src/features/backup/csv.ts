/** CSV para hojas de cálculo en español: separado por punto y coma, con coma decimal. */
type Cell = string | number | null | undefined

const quote = (text: string) => (/[";\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text)
const cell = (value: Cell) =>
  value === null || value === undefined ? '' : quote(typeof value === 'number' ? String(value).replace('.', ',') : value)

export const toCsv = (rows: Cell[][]) =>
  // La marca inicial hace que Excel reconozca los acentos.
  '\uFEFF' + rows.map((row) => row.map(cell).join(';')).join('\r\n') + '\r\n'

/** Lee un CSV con punto y coma, coma o tabulador, y comillas opcionales. */
export function parseCsv(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, '')
  const header = source.slice(0, source.search(/[\r\n]|$/))
  const separator = [';', '\t', ','].find((s) => header.includes(s)) ?? ';'
  const rows: string[][] = []
  let row: string[] = []
  let value = ''
  let quoted = false
  for (let i = 0; i < source.length; i++) {
    const c = source[i]!
    if (quoted) {
      if (c !== '"') value += c
      else if (source[i + 1] === '"') value += source[++i]
      else quoted = false
    } else if (c === '"' && value === '') quoted = true
    else if (c === separator) {
      row.push(value)
      value = ''
    } else if (c === '\n') {
      rows.push([...row, value])
      row = []
      value = ''
    } else if (c !== '\r') value += c
  }
  if (value || row.length) rows.push([...row, value])
  return rows.filter((r) => r.some((v) => v.trim()))
}

/** Filas como objetos por nombre de columna, en minúsculas. */
export function parseTable(text: string): { columns: string[]; rows: Record<string, string>[] } {
  const [head = [], ...body] = parseCsv(text)
  const columns = head.map((c) => c.trim().toLowerCase())
  return { columns, rows: body.map((r) => Object.fromEntries(columns.map((c, i) => [c, (r[i] ?? '').trim()]))) }
}

/** Fecha y hora locales. Acepta 2026-12-24 y lo que escribe Excel: 24/12/2026. */
export function parseDay(text: string): string | null {
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text)
  const local = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(text)
  const [y, m, d] = iso ? iso.slice(1) : local ? [local[3], local[2], local[1]] : []
  if (!y || !m || !d) return null
  const day = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  const date = new Date(`${day}T12:00`)
  return !Number.isNaN(date.getTime()) && date.getDate() === Number(d) ? day : null
}
