import { COLLECTIONS, db, GUEST, readDraft } from '@/db/local'
import { syncNow, syncStore } from '@/db/sync'
import { saveProfile, type Goal } from '@/features/profile/profile'
import { saveGoal } from '@/features/progress/goals'
import { generateRoutine } from '@/features/routines/generator'
import { createRoutine, type Routine } from '@/features/routines/model'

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

/** Guarda las respuestas y deja una rutina de principiante para gimnasio, con su meta semanal. */
export async function finishOnboarding(owner: string, answers: { name: string; goal: Goal; days: number }): Promise<Routine> {
  const { name, goal, days } = answers
  const routine = generateRoutine({ goal, days, level: 'principiante', equipment: ['barra', 'mancuernas', 'polea', 'maquina'] })
  await createRoutine(owner, routine)
  await saveGoal(owner, { period: 'semana', metric: 'entrenos', target: days })
  await saveProfile(owner, { name, goal })
  return routine
}
