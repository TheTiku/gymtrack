import { useRef, useState, type ChangeEvent } from 'react'
import { Check, Image, Trash2 } from 'lucide-react'
import { Button } from '@/ui/Button'
import { Notice } from '@/ui/Notice'
import { Sheet } from '@/ui/Sheet'
import { Avatar } from './Avatar'
import { modelPhoto, photoFromFile } from './photo'
import { PHOTO_GROUPS } from './models'
import type { Profile } from './profile'

interface Props {
  profile: Profile
  /** undefined la quita y vuelve la predeterminada. */
  onChange: (photo: string | undefined) => void
}

export function PhotoSection({ profile, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [group, setGroup] = useState('Personas')
  const input = useRef<HTMLInputElement>(null)

  const choose = (photo: string | undefined) => {
    setError('')
    onChange(photo)
    setOpen(false)
  }

  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // para poder elegir otra vez el mismo archivo
    if (!file) return
    setBusy(true)
    setError('')
    try {
      choose(await photoFromFile(file))
    } catch (e) {
      console.warn('Foto de perfil:', e)
      setError('No se ha podido abrir esa imagen. Prueba con otra.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError('')
          setOpen(true)
        }}
        className="mx-auto flex flex-col items-center gap-3 rounded-2xl px-4 py-1 font-medium"
      >
        <Avatar profile={profile} className="size-24 text-4xl" />
        Cambiar foto
      </button>

      <Sheet open={open} title="Foto de perfil" onClose={() => setOpen(false)}>
        <div className="space-y-6">
          <input ref={input} type="file" accept="image/*" aria-label="Foto de tu galería" className="hidden" onChange={pick} />
          <Button loading={busy} onClick={() => input.current?.click()}>
            {!busy && <Image size={20} aria-hidden />}
            Elegir de la galería
          </Button>
          {error && <Notice tone="error">{error}</Notice>}
          {profile.photo && (
            <Button variant="secondary" onClick={() => choose(undefined)}>
              <Trash2 size={20} aria-hidden />
              Quitar foto
            </Button>
          )}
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
                const selected = profile.photo === photo
                return (
                  <button
                    key={id}
                    type="button"
                    aria-label={label}
                    aria-pressed={selected}
                    onClick={() => choose(photo)}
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
        </div>
      </Sheet>
    </>
  )
}
