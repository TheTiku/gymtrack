import { lazy, Suspense } from 'react'
import { UserRound } from 'lucide-react'
import { modelIdOf } from './photo'
import type { Profile } from './profile'

// Son muchos dibujos: solo se descargan si se usa uno.
const ModelArt = lazy(() => import('./ModelArt'))

/** Foto elegida, modelo o, si no hay, la inicial del nombre. Quien lo usa pone el tamaño y el nombre accesible. */
export function Avatar({ profile, className }: { profile: Pick<Profile, 'name' | 'photo'>; className: string }) {
  const { name, photo } = profile
  const shape = `grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`
  const initial = (
    <span className={`bg-raised font-semibold ${shape}`} aria-hidden>
      {name ? name.charAt(0).toUpperCase() : <UserRound className="size-[45%]" />}
    </span>
  )
  const model = modelIdOf(photo)
  if (model)
    return (
      <Suspense fallback={<span className={`bg-raised ${shape}`} />}>
        <ModelArt id={model} className={shape} fallback={initial} />
      </Suspense>
    )
  if (photo) return <img src={photo} alt="" className={`object-cover ${shape}`} />
  return initial
}
