import type { Muscle } from './catalog'

type Shape = [muscle: Muscle, path: string]

// Media figura (la izquierda, con el centro en x = 50); la otra mitad es su reflejo.
const FRONT: Shape[] = [
  ['trapecio', 'M46 25 L46 31 L37 35 L49 35 L49 25Z'],
  ['hombros', 'M37 36 C28 34 23 40 24 49 C29 48 34 43 38 37Z'],
  ['pecho', 'M49 37 L39 37 C35 42 33 47 36 52 C41 56 47 55 49 52Z'],
  ['biceps', 'M24 51 C21 57 20 63 22 69 L28 68 C31 61 32 55 31 48Z'],
  ['antebrazos', 'M21 71 C17 79 16 87 16 95 L21 96 C25 89 28 79 28 70Z'],
  ['abdomen', 'M49 55 L42 56 C41 66 41 78 43 88 L49 93Z'],
  ['abdomen', 'M40 56 L36 55 C38 65 37 75 35 83 L41 86 C39 76 39 66 40 56Z'],
  ['aductores', 'M49 97 L44 92 C45 104 46 113 49 119Z'],
  ['cuadriceps', 'M42 91 L35 86 C30 98 31 116 36 132 L45 132 C47 120 45 104 42 91Z'],
  ['gemelos', 'M37 140 C34 150 35 162 38 175 L43 175 C46 162 46 150 44 140Z'],
]
const BACK: Shape[] = [
  ['trapecio', 'M49 25 L46 25 L46 30 L37 35 L44 42 L49 60Z'],
  ['hombros', 'M36 36 C28 34 23 40 24 49 C29 48 33 45 37 41Z'],
  ['espalda', 'M36 44 L42 44 L48 62 L49 77 L42 75 C36 65 34 54 36 44Z'],
  ['triceps', 'M24 51 C21 57 20 63 22 69 L28 68 C31 61 32 55 31 48Z'],
  ['antebrazos', 'M21 71 C17 79 16 87 16 95 L21 96 C25 89 28 79 28 70Z'],
  ['lumbar', 'M49 79 L41 77 L38 87 L49 91Z'],
  ['gluteos', 'M49 93 L38 89 C33 95 33 104 37 109 C42 111 48 109 49 105Z'],
  ['isquios', 'M36 112 C32 119 33 126 37 134 L45 134 C48 126 48 118 47 111Z'],
  ['gemelos', 'M37 139 C32 149 34 159 39 168 L43 168 C48 159 47 147 45 139Z'],
]

interface Props {
  /** De 0 (nada) a 1 (mucho) por músculo. */
  levels: Partial<Record<Muscle, number>>
  /** Lo que se ve, dicho con palabras. */
  label: string
  className?: string
}

/** Cuerpo por delante y por detrás con los músculos pintados. */
export const BodyMap = ({ levels, label, className = 'h-56' }: Props) => (
  <div role="img" aria-label={label} className={`flex justify-center gap-6 ${className}`}>
    <Figure shapes={FRONT} levels={levels} />
    <Figure shapes={BACK} levels={levels} />
  </div>
)

const MIRROR = 'matrix(-1 0 0 1 100 0)'

function Figure({ shapes, levels }: { shapes: Shape[]; levels: Props['levels'] }) {
  const body = (
    <>
      {shapes.map(([, d]) => (
        <path key={d} d={d} />
      ))}
      {/* Cuello, manos, rodillas, tobillos, cadera y tronco. */}
      <path d="M17 97 L20 97 L20 104 L17 104Z M38 134 L44 134 L44 140 L38 140Z M39 165 L43 165 L43 183 L35 183 L39 177Z M42 86 L49 86 L49 100 L42 92Z M36 42 L49 36 L49 90 L37 86Z" />
    </>
  )
  const painted = shapes.map(([muscle, d]) => {
    const level = levels[muscle] ?? 0
    return level > 0 && <path key={d} d={d} className="fill-accent-ink" opacity={0.35 + 0.65 * Math.min(1, level)} />
  })
  return (
    <svg viewBox="10 0 80 190" className="h-full" aria-hidden>
      {/* La transparencia va en el grupo: donde se solapan las piezas no se nota. */}
      <g className="fill-muted stroke-muted" strokeWidth={4} strokeLinejoin="round" opacity={0.35}>
        <ellipse cx={50} cy={13} rx={6.5} ry={9} />
        <g>{body}</g>
        <g transform={MIRROR}>{body}</g>
      </g>
      <g>{painted}</g>
      <g transform={MIRROR}>{painted}</g>
    </svg>
  )
}
