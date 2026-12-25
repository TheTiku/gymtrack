import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type LocalPhoto } from '@/db/local'

/** Fotos de la más antigua a la más reciente; undefined mientras se leen. */
export function usePhotos(owner: string): LocalPhoto[] | undefined {
  return useLiveQuery(async () => {
    const photos = await db.photos.where('owner').equals(owner).toArray()
    return photos.sort((a, b) => a.date.localeCompare(b.date))
  }, [owner])
}

export const countPhotos = (owner: string) => db.photos.where('owner').equals(owner).count()
export const deletePhoto = (id: string) => db.photos.delete(id)
export const deleteAllPhotos = (owner: string) => db.photos.where('owner').equals(owner).delete()

export async function savePhoto(owner: string, date: string, image: Blob) {
  await db.photos.add({ id: crypto.randomUUID(), owner, date, image: await image.arrayBuffer() })
}

const MAX_SIDE = 1440
/** Reduce la imagen para que quepan muchas. Falla si el archivo no es una imagen legible. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff' // JPEG no tiene transparencia
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se ha podido convertir la imagen'))), 'image/jpeg', 0.85),
  )
}

/** Dirección temporal para enseñar una imagen; se libera al dejar de usarla. */
export function useImageUrl(image: ArrayBuffer | Blob): string | undefined {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    const next = URL.createObjectURL(image instanceof Blob ? image : new Blob([image], { type: 'image/jpeg' }))
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [image])
  return url
}
