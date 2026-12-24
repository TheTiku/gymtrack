import { ANIMALES } from './animales'
import type { PhotoModels } from './art'
import { COMIDA } from './comida'
import { DEPORTES } from './deportes'
import { GIMNASIO } from './gimnasio'
import { NATURALEZA } from './naturaleza'
import { PERSONAJES } from './personajes'
import { PERSONAS } from './personas'

export const PHOTO_GROUPS: Record<string, PhotoModels> = {
  Personas: PERSONAS,
  Animales: ANIMALES,
  Gimnasio: GIMNASIO,
  Deportes: DEPORTES,
  Comida: COMIDA,
  Personajes: PERSONAJES,
  Naturaleza: NATURALEZA,
}

/** La clave de cada modelo se guarda en el perfil: se pueden añadir, pero no cambiar, repetir ni quitar. */
export const PHOTO_MODELS: PhotoModels = Object.assign({}, ...Object.values(PHOTO_GROUPS))
