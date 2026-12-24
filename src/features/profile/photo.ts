import { PHOTO_MODELS } from './photoModels'

const MODEL_PREFIX = 'modelo:'
export const modelPhoto = (id: string) => MODEL_PREFIX + id
export const modelOf = (photo?: string) =>
  photo?.startsWith(MODEL_PREFIX) && Object.hasOwn(PHOTO_MODELS, photo.slice(MODEL_PREFIX.length))
    ? PHOTO_MODELS[photo.slice(MODEL_PREFIX.length)]
    : undefined

// Va dentro del perfil, que se sube entero en cada cambio: tiene que ocupar poco.
const SIZE = 256
const MAX_LENGTH = 150_000
const isImage = (photo: string) => photo.length <= MAX_LENGTH && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(photo)

export const isPhoto = (value: unknown): value is string =>
  typeof value === 'string' && (modelOf(value) !== undefined || isImage(value))

/** Recorta el centro de la imagen en un cuadrado pequeño. Falla si el archivo no es una imagen legible. */
export async function photoFromFile(file: File): Promise<string> {
  const image = await createImageBitmap(file)
  const side = Math.min(image.width, image.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff' // JPEG no tiene transparencia
  context.fillRect(0, 0, SIZE, SIZE)
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
  image.close()
  const photo = canvas.toDataURL('image/jpeg', 0.85)
  if (!isPhoto(photo)) throw new Error('No se ha podido convertir la imagen')
  return photo
}
