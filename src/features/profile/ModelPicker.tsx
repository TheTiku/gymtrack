import { useState } from 'react'
import { Check } from 'lucide-react'
import { Avatar } from './Avatar'
import { PHOTO_GROUPS } from './models'
import { modelPhoto } from './photo'

/** Los modelos por categorías. */
export default function ModelPicker({ photo: current, onChoose }: { photo: string | undefined; onChoose: (photo: string) => void }) {
  const [group, setGroup] = useState('Personas')
  return (
    <div>
      <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]" role="group" aria-label="Categoría">
        {Object.keys(PHOTO_GROUPS).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === group}
            onClick={(e) => {
              setGroup(name)
              e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
            }}
            className={`min-h-11 shrink-0 rounded-full px-4 font-medium ${name === group ? 'bg-accent text-on-accent' : 'bg-raised'}`}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-x-2 gap-y-4" role="group" aria-label={group}>
        {Object.entries(PHOTO_GROUPS[group]!).map(([id, { label }]) => {
          const photo = modelPhoto(id)
          const selected = current === photo
          return (
            <button
              key={id}
              type="button"
              aria-label={label}
              aria-pressed={selected}
              onClick={() => onChoose(photo)}
              className="relative mx-auto rounded-full transition active:scale-95"
            >
              <Avatar profile={{ name: '', photo }} className="size-16" />
              {selected && (
                <span className="absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-full bg-ink text-surface">
                  <Check size={16} strokeWidth={3} aria-hidden />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
