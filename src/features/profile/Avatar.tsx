import { UserRound } from 'lucide-react'
import { textOn } from '@/lib/color'
import { modelOf } from './photo'
import type { Profile } from './profile'

/** Foto elegida, modelo o, si no hay, la inicial del nombre. Quien lo usa pone el tamaño y el nombre accesible. */
export function Avatar({ profile, className }: { profile: Pick<Profile, 'name' | 'photo'>; className: string }) {
  const { name, photo } = profile
  const shape = `grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`
  const model = modelOf(photo)
  if (model)
    return (
      <span className={shape} style={{ background: model.color, color: textOn(model.color) }} aria-hidden>
        <model.Icon className="size-[55%]" />
      </span>
    )
  if (photo) return <img src={photo} alt="" className={`object-cover ${shape}`} />
  return (
    <span className={`bg-raised font-semibold ${shape}`} aria-hidden>
      {name ? name.charAt(0).toUpperCase() : <UserRound className="size-[45%]" />}
    </span>
  )
}
