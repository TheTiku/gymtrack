import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { niceTicks } from '@/lib/scale'
import { shortDate } from '@/lib/time'

export interface Point {
  at: number
  value: number
}

interface Props {
  label: string
  /** Del más antiguo al más reciente, ya en las unidades que se muestran. */
  points: Point[]
  format: (value: number) => string
}

const HEIGHT = 190
const TOP = 10
const BOTTOM = 26
const axisNumber = (value: number) => value.toLocaleString('es-ES', { maximumFractionDigits: 2 })

/**
 * Evolución de una medida. La lectura va encima de la gráfica, donde el dedo no la tapa:
 * muestra el último valor o el punto que se toca (o se recorre con las flechas).
 */
export function LineChart({ label, points, format }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  useEffect(() => setPicked(null), [points.length, label])

  const last = points.length - 1
  const index = Math.min(picked ?? last, last)
  const current = points[index]!
  const change = points[last]!.value - points[0]!.value

  const values = points.map((p) => p.value)
  const ticks = niceTicks(Math.min(...values), Math.max(...values))
  const [low, high] = [ticks[0]!, ticks.at(-1)!]
  const left = Math.max(...ticks.map((t) => axisNumber(t).length)) * 7 + 10
  const right = width - 8
  const [start, end] = [points[0]!.at, points[last]!.at]
  const x = (at: number) => (end === start ? (left + right) / 2 : left + 6 + ((at - start) / (end - start)) * (right - left - 6))
  const y = (value: number) => TOP + (1 - (value - low) / (high - low)) * (HEIGHT - TOP - BOTTOM)

  function pick(e: PointerEvent<HTMLDivElement>) {
    const pointer = e.clientX - e.currentTarget.getBoundingClientRect().left
    let nearest = 0
    points.forEach((p, i) => {
      if (Math.abs(x(p.at) - pointer) < Math.abs(x(points[nearest]!.at) - pointer)) nearest = i
    })
    setPicked(nearest)
  }

  function onKeyDown(e: KeyboardEvent) {
    const next = { ArrowLeft: index - 1, ArrowDown: index - 1, ArrowRight: index + 1, ArrowUp: index + 1, Home: 0, End: last }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setPicked(Math.max(0, Math.min(last, next)))
  }

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <p>
          <span className="block font-mono text-2xl font-bold">{format(current.value)}</span>
          <span className="block text-sm text-muted">{shortDate(current.at)}</span>
        </p>
        {last > 0 && (
          <p className="text-right">
            <span className="block font-mono font-semibold">
              {change > 0 ? '+' : change < 0 ? '−' : ''}
              {format(Math.abs(change))}
            </span>
            <span className="block text-sm text-muted">desde el {shortDate(start)}</span>
          </p>
        )}
      </div>
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label={`${label}: gráfica, usa las flechas para recorrerla`}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={index}
        aria-valuetext={`${format(current.value)}, ${shortDate(current.at)}`}
        onPointerDown={pick}
        onPointerMove={pick}
        onPointerLeave={() => setPicked(null)}
        onKeyDown={onKeyDown}
        onBlur={() => setPicked(null)}
        className="mt-3 touch-pan-y rounded-lg select-none"
        style={{ height: HEIGHT }}
      >
        {width > 0 && (
          <svg width={width} height={HEIGHT} aria-hidden className="block">
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} className="stroke-line" />
                <text x={left - 8} y={y(tick)} dy="0.35em" textAnchor="end" className="fill-muted font-mono text-[11px]">
                  {axisNumber(tick)}
                </text>
              </g>
            ))}
            {picked !== null && (
              <line x1={x(current.at)} x2={x(current.at)} y1={TOP} y2={HEIGHT - BOTTOM} className="stroke-control" />
            )}
            <polyline
              points={points.map((p) => `${x(p.at)},${y(p.value)}`).join(' ')}
              className="fill-none stroke-accent-ink"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx={x(current.at)} cy={y(current.value)} r={5} className="fill-accent-ink stroke-surface" strokeWidth={2} />
            <text x={last > 0 ? left : (left + right) / 2} y={HEIGHT - 6} textAnchor={last > 0 ? 'start' : 'middle'} className="fill-muted text-[11px]">
              {shortDate(start)}
            </text>
            {last > 0 && (
              <text x={right} y={HEIGHT - 6} textAnchor="end" className="fill-muted text-[11px]">
                {shortDate(end)}
              </text>
            )}
          </svg>
        )}
      </div>
    </div>
  )
}
