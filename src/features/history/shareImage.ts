export interface ShareContent {
  title: string
  date: string
  stats: [label: string, value: string][]
  lines: [name: string, detail: string][]
  /** Frase destacada, como los récords del día. */
  highlight?: string
}

const WIDTH = 1080
const HEIGHT = 1350
const MARGIN = 84

/** Recorta con puntos suspensivos lo que no quepa. */
function fit(ctx: CanvasRenderingContext2D, text: string, width: number) {
  if (ctx.measureText(text).width <= width) return text
  let cut = text
  while (cut && ctx.measureText(`${cut}…`).width > width) cut = cut.slice(0, -1)
  return `${cut.trimEnd()}…`
}

/** Dibuja el resumen del entreno con los colores de la app. Todo ocurre en el móvil: no se sube nada. */
export async function drawWorkout({ title, date, stats, lines, highlight }: ShareContent): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')!
  const style = getComputedStyle(document.body)
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#C6F135'
  const font = (weight: number, size: number) => (ctx.font = `${weight} ${size}px ${style.fontFamily}`)
  /** Reduce la letra hasta que quepa. */
  const shrink = (text: string, weight: number, size: number, min: number, width: number) => {
    font(weight, size)
    while (size > min && ctx.measureText(text).width > width) font(weight, (size -= 2))
  }
  const inner = WIDTH - MARGIN * 2

  // Siempre oscura: en cualquier chat o historia se lee igual.
  ctx.fillStyle = '#0a0a0b'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  ctx.fillStyle = accent
  ctx.fillRect(0, 0, WIDTH, 16)

  ctx.fillStyle = '#a1a1aa'
  font(500, 38)
  ctx.fillText(fit(ctx, date, inner), MARGIN, 140)
  ctx.fillStyle = '#ffffff'
  shrink(title, 800, 84, 48, inner)
  ctx.fillText(fit(ctx, title, inner), MARGIN, 240)

  const column = inner / stats.length
  stats.forEach(([label, value], i) => {
    ctx.fillStyle = accent
    shrink(value, 800, 66, 36, column - 24)
    ctx.fillText(fit(ctx, value, column - 20), MARGIN + i * column, 370)
    ctx.fillStyle = '#a1a1aa'
    font(500, 34)
    ctx.fillText(label, MARGIN + i * column, 422)
  })

  let y = 520
  if (highlight) {
    ctx.fillStyle = accent
    ctx.beginPath()
    ctx.roundRect(MARGIN, y - 20, inner, 100, 28)
    ctx.fill()
    ctx.fillStyle = '#0a0a0b'
    font(700, 40)
    ctx.fillText(fit(ctx, highlight, inner - 72), MARGIN + 36, y + 44)
    y += 150
  }
  const room = Math.floor((HEIGHT - 150 - y) / 104)
  const shown = lines.length > room ? lines.slice(0, room - 1) : lines
  for (const [name, detail] of shown) {
    ctx.fillStyle = '#ffffff'
    font(600, 38)
    ctx.fillText(fit(ctx, name, inner), MARGIN, y + 24)
    ctx.fillStyle = '#a1a1aa'
    font(400, 32)
    ctx.fillText(fit(ctx, detail, inner), MARGIN, y + 66)
    y += 104
  }
  if (shown.length < lines.length) {
    ctx.fillStyle = '#a1a1aa'
    font(500, 34)
    ctx.fillText(`Y ${lines.length - shown.length} ejercicios más`, MARGIN, y + 24)
  }

  ctx.fillStyle = '#ffffff'
  font(700, 38)
  ctx.fillText('GymTrack', MARGIN, HEIGHT - 70)
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Sin imagen'))), 'image/png'))
}

/** Abre el menú de compartir del móvil; donde no lo hay, descarga la imagen. */
export async function shareWorkout(content: ShareContent) {
  const file = new File([await drawWorkout(content)], 'entreno-gymtrack.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      return await navigator.share({ files: [file] })
    } catch (error) {
      if ((error as Error).name === 'AbortError') return // cancelar no es un fallo
    }
  }
  const { saveFile } = await import('@/features/backup/saveFile')
  await saveFile(file.name, file, file.type)
}
