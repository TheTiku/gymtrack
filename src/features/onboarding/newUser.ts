import { COLLECTIONS, db, GUEST, readDraft } from '@/db/local'
import { syncNow, syncStore } from '@/db/sync'
import { saveProfile } from '@/features/profile/profile'
import { saveGoal } from '@/features/progress/goals'
import { generateRoutine } from '@/features/routines/generator'
import { createRoutine, type Routine } from '@/features/routines/model'
import { clearAnswers, PLACE_EQUIPMENT, readAnswers, type Answers } from './answers'

const PATIENCE_MS = 8000

/** Cuenta también lo borrado: quien vació sus datos ya conoce la app. */
async function hasData(owner: string) {
  const counts = await Promise.all(COLLECTIONS.map((c) => db.records(c).where('owner').equals(owner).count()))
  return counts.some((n) => n > 0) || (await readDraft(owner)) !== null
}

/**
 * Si es la primera vez que se usa la app. Con cuenta hay que mirar antes en la nube: en un
 * móvil nuevo no hay nada guardado, y contestar la bienvenida pisaría el perfil que ya tenía.
 * Ante la duda (sin conexión, o tarda demasiado) se da por conocida.
 */
export async function isNewUser(owner: string): Promise<boolean> {
  if (await hasData(owner)) return false
  if (owner === GUEST) return true
  await Promise.race([syncNow(), new Promise((resolve) => setTimeout(resolve, PATIENCE_MS))])
  return syncStore.get().status === 'idle' && !(await hasData(owner))
}

export const routineFor = ({ goal, days, level, place }: Omit<Answers, 'name'>): Routine =>
  generateRoutine({ goal, days, level, equipment: PLACE_EQUIPMENT[place] })

/** Guarda las respuestas y deja la rutina hecha, con su meta semanal. */
export async function finishOnboarding(owner: string, answers: Answers): Promise<Routine> {
  const { name, goal, days, level } = answers
  const routine = routineFor(answers)
  await createRoutine(owner, routine)
  await saveGoal(owner, { period: 'semana', metric: 'entrenos', target: days })
  // Quien ya tiene experiencia echa en falta el RPE y los discos; a los demás les estorban.
  await saveProfile(owner, { name, goal, ...(level === 'avanzado' && { expert: true }) })
  return routine
}

let preparing: { owner: string; work: Promise<boolean> } | null = null

/**
 * Deja lista la app al entrar: si es una cuenta nueva y ya se contestaron las preguntas, crea la
 * rutina. Devuelve true si aún hay que hacerlas. A una cuenta con datos no se le añade nada.
 */
export function prepareUser(owner: string): Promise<boolean> {
  // Dos llamadas a la vez crearían dos rutinas.
  if (preparing?.owner !== owner) {
    const work = prepare(owner).finally(() => (preparing = null))
    preparing = { owner, work }
  }
  return preparing!.work
}

async function prepare(owner: string) {
  if (!(await isNewUser(owner))) {
    if (await hasData(owner)) clearAnswers()
    return false
  }
  const answers = readAnswers()
  if (!answers) return true
  // Guardar el perfil, aunque sea vacío, hace que no se vuelva a preguntar.
  if ('skipped' in answers) await saveProfile(owner, {})
  else await finishOnboarding(owner, answers)
  clearAnswers()
  return false
}
