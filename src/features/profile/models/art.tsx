import type { ReactNode } from 'react'

// Piezas comunes de las ilustraciones: un lienzo de 100 × 100 que luego se recorta en círculo.

export interface PhotoModel {
  label: string
  art: ReactNode
}
export type PhotoModels = Record<string, PhotoModel>

export const INK = '#1F1D2B'

export const Art = ({ bg, children }: { bg: string; children: ReactNode }) => (
  <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
    <rect width="100" height="100" fill={bg} />
    {children}
  </svg>
)
export const model = (label: string, bg: string, art: ReactNode): PhotoModel => ({ label, art: <Art bg={bg}>{art}</Art> })

export const Eyes = ({ y, gap = 14, r = 3.4, color = INK }: { y: number; gap?: number; r?: number; color?: string }) => (
  <>
    {[50 - gap, 50 + gap].map((x) => (
      <g key={x}>
        <circle cx={x} cy={y} r={r} fill={color} />
        <circle cx={x + 1.1} cy={y - 1.2} r={r / 3} fill="#fff" />
      </g>
    ))}
  </>
)
/** Hocico: nariz y boca. */
export const Snout = ({ y, color = INK }: { y: number; color?: string }) => (
  <>
    <path d={`M44 ${y}Q50 ${y - 3} 56 ${y}Q55 ${y + 6} 50 ${y + 7}Q45 ${y + 6} 44 ${y}Z`} fill={color} />
    <path d={`M50 ${y + 7}V${y + 10}M42 ${y + 10}Q46 ${y + 15} 50 ${y + 10}Q54 ${y + 15} 58 ${y + 10}`} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
  </>
)
/** Dibuja la mitad izquierda y su reflejo. */
export const Mirror = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="matrix(-1 0 0 1 100 0)">{children}</g>
  </>
)
