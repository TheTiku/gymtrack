import { useRef, useState, type ChangeEvent } from 'react'
import { Camera, Columns2, Download } from 'lucide-react'
import { useAccount } from '@/app/account'
import type { LocalPhoto } from '@/db/local'
import { saveFile } from '@/features/backup/saveFile'
import { DAY_PROBLEM, dayKey, FIRST_DAY, isPastDay, shortDate } from '@/lib/time'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { Notice } from '@/ui/Notice'
import { Select } from '@/ui/Select'
import { Sheet } from '@/ui/Sheet'
import { dateOf } from './model'
import { deletePhoto, savePhoto, shrinkPhoto, useImageUrl, usePhotos } from './photos'

export function PhotosSection() {
  const { owner } = useAccount()
  const photos = usePhotos(owner)
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState<{ image: Blob; date: string } | null>(null)
  const [shown, setShown] = useState<LocalPhoto | null>(null)
  const [comparing, setComparing] = useState(false)
  if (!photos) return null
  const today = dayKey(Date.now())

  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // para poder elegir otra vez el mismo archivo
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const image = await shrinkPhoto(file)
      // La fecha del archivo suele ser la de la foto; se puede corregir antes de guardar.
      const taken = dayKey(file.lastModified)
      setDraft({ image, date: isPastDay(taken) ? taken : today })
    } catch (e) {
      console.warn('Foto de progreso:', e)
      setError('No se ha podido abrir esa imagen. Prueba con otra.')
    } finally {
      setBusy(false)
    }
  }

  async function save() {
    if (!draft) return
    setBusy(true)
    try {
      await savePhoto(owner, draft.date, draft.image)
      void navigator.storage?.persist?.() // que el navegador no las borre si falta espacio
    } catch (e) {
      console.warn('Foto de progreso:', e)
      setError('No se ha podido guardar la foto. Puede que no quede espacio en el móvil.')
    } finally {
      setDraft(null)
      setBusy(false)
    }
  }

  return (
    <section>
      <h2 className="text-lg font-semibold">Fotos de progreso</h2>
      <p className="mt-1 mb-4 text-sm text-pretty text-muted">
        Solo se guardan en este móvil.{photos.length > 0 && ' Si borras la app, se pierden: toca una para guardar una copia.'}
      </p>

      {photos.length > 0 && (
        <ul className="mb-4 grid grid-cols-3 gap-2">
          {photos.toReversed().map((photo) => (
            <li key={photo.id}>
              <button type="button" onClick={() => setShown(photo)} className="block w-full text-left">
                <Picture image={photo.image} label={`Foto del ${shortDate(dateOf(photo.date))}`} className="aspect-[3/4] object-cover" />
                <span className="mt-1 block text-sm text-muted">{shortDate(dateOf(photo.date))}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3">
        {error && <Notice tone="error">{error}</Notice>}
        <input ref={input} type="file" accept="image/*" aria-label="Foto de progreso" className="hidden" onChange={pick} />
        <Button variant="secondary" loading={busy} onClick={() => input.current?.click()}>
          {!busy && <Camera size={20} aria-hidden />}
          Añadir foto
        </Button>
        {photos.length > 1 && (
          <Button variant="secondary" onClick={() => setComparing(true)}>
            <Columns2 size={20} aria-hidden />
            Comparar antes y después
          </Button>
        )}
      </div>

      <Sheet open={draft !== null} title="Guardar foto" onClose={() => setDraft(null)}>
        {draft && (
          <div className="space-y-5">
            <Picture image={draft.image} label="Foto elegida" className="max-h-[45dvh] object-contain" />
            <Field
              label="Día de la foto"
              type="date"
              min={FIRST_DAY}
              max={today}
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
            />
            {!isPastDay(draft.date) && <Notice tone="error">{DAY_PROBLEM}</Notice>}
            <Button loading={busy} disabled={!isPastDay(draft.date)} onClick={() => void save()}>
              Guardar
            </Button>
          </div>
        )}
      </Sheet>

      <Sheet open={shown !== null} title={shown ? shortDate(dateOf(shown.date)) : ''} onClose={() => setShown(null)}>
        {shown && <PhotoDetail key={shown.id} photo={shown} onDeleted={() => setShown(null)} />}
      </Sheet>

      <Sheet open={comparing} title="Antes y después" onClose={() => setComparing(false)}>
        {comparing && photos.length > 1 && <Compare photos={photos} />}
      </Sheet>
    </section>
  )
}

function Picture({ image, label, className }: { image: ArrayBuffer | Blob; label: string; className: string }) {
  const url = useImageUrl(image)
  return <img src={url} alt={label} className={`w-full rounded-xl bg-raised ${className}`} />
}

function PhotoDetail({ photo, onDeleted }: { photo: LocalPhoto; onDeleted: () => void }) {
  const [asking, setAsking] = useState(false)
  const [failed, setFailed] = useState(false)
  return (
    <div className="space-y-4">
      <Picture image={photo.image} label={`Foto del ${shortDate(dateOf(photo.date))}`} className="max-h-[60dvh] object-contain" />
      {failed && <Notice tone="error">No se ha podido guardar la foto fuera de la app.</Notice>}
      <Button
        variant="secondary"
        onClick={() => void saveFile(`gymtrack-${photo.date}.jpg`, photo.image, 'image/jpeg').catch(() => setFailed(true))}
      >
        <Download size={20} aria-hidden />
        Guardar una copia
      </Button>
      {asking && <p className="text-pretty text-muted">¿Seguro? No hay otra copia de esta foto en la app.</p>}
      <Button variant="danger" onClick={() => (asking ? void deletePhoto(photo.id).then(onDeleted) : setAsking(true))}>
        {asking ? 'Sí, borrar foto' : 'Borrar foto'}
      </Button>
    </div>
  )
}

/** De entrada, la primera foto y la última. */
function Compare({ photos }: { photos: LocalPhoto[] }) {
  const [ids, setIds] = useState([photos[0]!.id, photos.at(-1)!.id])
  return (
    <div className="grid grid-cols-2 gap-3">
      {['Antes', 'Después'].map((label, side) => {
        const photo = photos.find((p) => p.id === ids[side]) ?? photos[0]!
        return (
          <div key={label}>
            <p className="mb-2 font-medium">{label}</p>
            <Select label={label} value={photo.id} onChange={(e) => setIds((now) => now.map((id, i) => (i === side ? e.target.value : id)))}>
              {photos.map((p) => (
                <option key={p.id} value={p.id}>
                  {shortDate(dateOf(p.date))}
                </option>
              ))}
            </Select>
            <Picture image={photo.image} label={`${label}: ${shortDate(dateOf(photo.date))}`} className="mt-3 aspect-[9/16] object-contain" />
          </div>
        )
      })}
    </div>
  )
}
