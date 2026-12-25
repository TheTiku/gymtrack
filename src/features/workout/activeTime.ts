const MINUTE = 60_000
/** Sin tocar nada durante más de esto, el entreno se quedó abierto. Deja margen para una sesión larga de cardio. */
const FORGOTTEN = 90 * MINUTE
/** Lo que se cuenta de un olvido: la última serie y recoger. */
const GRACE = 5 * MINUTE

export interface Activity {
  /** Último cambio en el entreno. */
  activeAt?: number
  /** Tiempo olvidado que ya se ha descontado. */
  idle?: number
}
interface Timed extends Activity {
  workout: { startedAt: number }
}

/** Tiempo que el entreno ha pasado abierto y olvidado, en ms. */
export function idleTime({ workout, activeAt, idle = 0 }: Timed, now: number) {
  // Los entrenos empezados antes de existir esta cuenta no saben cuándo se tocaron: se les supone una hora.
  const gap = now - (activeAt ?? workout.startedAt + 60 * MINUTE)
  return idle + (gap > FORGOTTEN ? gap - GRACE : 0)
}

/** Tiempo de entreno de verdad, en ms. */
export const workedTime = (draft: Timed, now: number) => Math.max(0, now - draft.workout.startedAt - idleTime(draft, now))

/** Final de un circuito: si la app se quedó en segundo plano, cuenta solo lo que dura el circuito. */
export const circuitEnd = (startedAt: number, seconds: number, now: number) =>
  now - startedAt > FORGOTTEN ? startedAt + seconds * 1000 : now
