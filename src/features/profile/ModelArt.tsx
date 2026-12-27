import type { ReactNode } from 'react'
import { PHOTO_MODELS } from './models'

/** El dibujo de un modelo. Uno de una versión más nueva de la app no está: se ve lo de siempre. */
export default function ModelArt({ id, className, fallback }: { id: string; className: string; fallback: ReactNode }) {
  if (!Object.hasOwn(PHOTO_MODELS, id)) return fallback
  return (
    <span className={className} aria-hidden>
      {PHOTO_MODELS[id]!.art}
    </span>
  )
}
