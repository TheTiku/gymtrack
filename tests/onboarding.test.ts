import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { COLLECTIONS, db, deleteRecord, getRecord, GUEST, PROFILE_ID, updateRecord, writeDraft } from '@/db/local'
import { clearAnswers, readAnswers, saveAnswers, type Answers } from '@/features/onboarding/answers'
import { finishOnboarding, isNewUser, prepareUser, routineFor } from '@/features/onboarding/newUser'
import { getExercise } from '@/features/exercises/catalog'
import type { Routine } from '@/features/routines/model'

const cloud = vi.hoisted(() => ({ status: 'idle', pull: async () => {} }))
vi.mock('@/db/sync', () => ({
  syncNow: () => cloud.pull(),
  syncStore: { get: () => ({ status: cloud.status }) },
}))

const ME = 'user-1'
const ANSWERS: Answers = { name: 'Ana', goal: 'fuerza', level: 'principiante', place: 'gimnasio', days: 3 }
const stored = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => stored.get(k) ?? null,
  setItem: (k: string, v: string) => void stored.set(k, v),
  removeItem: (k: string) => void stored.delete(k),
})
beforeEach(async () => {
  clearAnswers()
  cloud.status = 'idle'
  cloud.pull = async () => {}
  await Promise.all([...COLLECTIONS.map((c) => db.records(c).clear()), db.meta.clear()])
})

it('sin nada guardado es nuevo, con cuenta o sin ella', async () => {
  expect(await isNewUser(GUEST)).toBe(true)
  expect(await isNewUser(ME)).toBe(true)
})

it('con cualquier dato, borrado o a medias, ya no lo es', async () => {
  await updateRecord('workouts', GUEST, 'a', () => ({}))
  await deleteRecord('workouts', GUEST, 'a')
  expect(await isNewUser(GUEST)).toBe(false)
  await writeDraft(ME, { id: 'x' })
  expect(await isNewUser(ME)).toBe(false)
})

it('en un móvil nuevo espera a lo que haya en la nube', async () => {
  cloud.pull = () => updateRecord('profiles', ME, PROFILE_ID, () => ({ name: 'Ana' }))
  expect(await isNewUser(ME)).toBe(false)
})

it('si no puede mirar en la nube, no pregunta', async () => {
  cloud.status = 'offline'
  expect(await isNewUser(ME)).toBe(false)
})

it('deja guardados el perfil, la rutina y la meta', async () => {
  const routine = await finishOnboarding(GUEST, ANSWERS)
  expect(routine.days).toHaveLength(3)
  expect(await getRecord('profiles', GUEST, PROFILE_ID)).toMatchObject({ name: 'Ana', goal: 'fuerza' })
  expect(await getRecord('goals', GUEST, 'semana-entrenos')).toMatchObject({ target: 3 })
  const [saved] = await db.records('routines').toArray()
  expect((saved!.data as Routine).days.every((d) => d.exercises.length >= 4)).toBe(true)
  expect(await isNewUser(GUEST)).toBe(false)
})

describe('entrar con la cuenta recién creada', () => {
  const routines = () => db.records('routines').where('owner').equals(ME).count()
  it('crea una sola rutina con lo que ya se contestó', async () => {
    saveAnswers(ANSWERS)
    expect(await Promise.all([prepareUser(ME), prepareUser(ME)])).toEqual([false, false])
    expect(await routines()).toBe(1)
    expect(readAnswers()).toBeNull()
    expect(await prepareUser(ME)).toBe(false)
    expect(await routines()).toBe(1)
  })
  it('sin respuestas, pregunta; si se saltaron, no', async () => {
    expect(await prepareUser(ME)).toBe(true)
    saveAnswers({ skipped: true })
    expect(await prepareUser(ME)).toBe(false)
    expect(await routines()).toBe(0)
    expect(await isNewUser(ME)).toBe(false)
  })
  it('en una cuenta que ya tenía datos no añade ni cambia nada', async () => {
    saveAnswers(ANSWERS)
    cloud.pull = () => updateRecord('profiles', ME, PROFILE_ID, () => ({ name: 'Luis' }))
    expect(await prepareUser(ME)).toBe(false)
    expect(await routines()).toBe(0)
    expect(await getRecord('profiles', ME, PROFILE_ID)).toEqual({ name: 'Luis' })
    expect(readAnswers()).toBeNull()
  })
  it('sin conexión guarda las respuestas para la próxima vez', async () => {
    saveAnswers(ANSWERS)
    cloud.status = 'offline'
    expect(await prepareUser(ME)).toBe(false)
    expect(readAnswers()).toEqual(ANSWERS)
  })
})

it('la rutina se adapta al material y al nivel', async () => {
  for (const [place, allowed] of [['casa', ['corporal', 'mancuernas']], ['nada', ['corporal']]] as const) {
    const ids = routineFor({ ...ANSWERS, place }).days.flatMap((d) => d.exercises.map((e) => e.exerciseId))
    for (const id of ids) expect(allowed).toContain(getExercise(id).equipment)
  }
  await finishOnboarding(ME, { ...ANSWERS, level: 'avanzado' })
  expect(await getRecord('profiles', ME, PROFILE_ID)).toMatchObject({ expert: true })
})
