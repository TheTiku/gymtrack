import { readDraft, updateRecord, writeDraft } from '@/db/local'
import { getExercise } from '@/features/exercises/catalog'
import { notify, vibrate } from '@/lib/notify'
import { createStore } from '@/lib/store'
import { showBanner } from '@/ui/Banner'
import { idleTime, type Activity } from './activeTime'
import { finished } from './edits'
import type { Workout } from './model'

export interface Rest {
  endsAt: number
  seconds: number
  /** Ejercicio que toca después, para el aviso. */
  next: string | null
}

export interface Draft extends Activity {
  id: string
  workout: Workout
  rest: Rest | null
}

/**
 * Entreno en curso. Se tiene en memoria para responder al instante y se guarda
 * en cada cambio, así que cerrar la app a mitad no pierde nada.
 */
const store = createStore<{ owner: string | null; draft: Draft | null }>({ owner: null, draft: null })
export const useDraft = () => store.use().draft

let restTimer: ReturnType<typeof setTimeout> | undefined

function setDraft(draft: Draft | null) {
  const { owner } = store.get()
  if (!owner) return
  store.set({ draft })
  void writeDraft(owner, draft)
}

export async function loadDraft(owner: string) {
  unloadDraft()
  const draft = await readDraft<Draft>(owner)
  store.set({ owner, draft })
  scheduleRestEnd()
}

export function unloadDraft() {
  clearTimeout(restTimer)
  store.set({ owner: null, draft: null })
}

/** Empieza un entreno libre o el que se le pase. Si ya hay uno en curso, lo respeta. */
export function startWorkout(workout?: Workout) {
  if (store.get().draft) return
  const now = Date.now()
  setDraft({
    id: crypto.randomUUID(),
    workout: workout ?? { name: '', startedAt: now, endedAt: null, exercises: [] },
    rest: null,
    activeAt: now,
  })
}

export function editWorkout(change: (workout: Workout) => Workout) {
  const { draft } = store.get()
  if (!draft) return
  const now = Date.now()
  setDraft({ ...draft, workout: change(draft.workout), activeAt: now, idle: idleTime(draft, now) })
}

export function setRest(rest: Rest | null) {
  const { draft } = store.get()
  if (!draft) return
  setDraft({ ...draft, rest })
  scheduleRestEnd()
}

export const startRest = (seconds: number, next: string | null) =>
  setRest(seconds > 0 ? { endsAt: Date.now() + seconds * 1000, seconds, next } : null)

export function adjustRest(delta: number) {
  const rest = store.get().draft?.rest
  if (rest) setRest({ ...rest, endsAt: rest.endsAt + delta * 1000, seconds: Math.max(1, rest.seconds + delta) })
}

function scheduleRestEnd() {
  clearTimeout(restTimer)
  const rest = store.get().draft?.rest
  if (rest) restTimer = setTimeout(endRest, Math.max(0, rest.endsAt - Date.now()), rest)
}

function endRest(rest: Rest) {
  const late = Date.now() - rest.endsAt > 60_000
  setRest(null)
  // Al reabrir la app mucho después, el aviso ya no aporta nada.
  if (late) return
  const text = rest.next ? `Siguiente: ${getExercise(rest.next).name}` : undefined
  vibrate([200, 100, 200])
  showBanner({ icon: 'rest', title: 'Descanso terminado', text })
  if (document.visibilityState === 'hidden') void notify('Descanso terminado', text ?? 'A por la siguiente serie.', 'descanso')
}

/** Guarda el entreno en el historial y devuelve su id. */
export async function finishWorkout(name: string): Promise<string | null> {
  const { owner, draft } = store.get()
  if (!owner || !draft) return null
  const now = Date.now()
  const workout = finished({ ...draft.workout, name }, Math.max(draft.workout.startedAt, now - idleTime(draft, now)))
  await updateRecord<Workout>('workouts', owner, draft.id, () => workout)
  discardWorkout()
  return draft.id
}

export function discardWorkout() {
  clearTimeout(restTimer)
  setDraft(null)
}
