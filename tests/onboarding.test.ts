import 'fake-indexeddb/auto'
import { beforeEach, expect, it, vi } from 'vitest'
import { COLLECTIONS, db, deleteRecord, getRecord, GUEST, PROFILE_ID, updateRecord, writeDraft } from '@/db/local'
import { finishOnboarding, isNewUser } from '@/features/onboarding/newUser'
import type { Routine } from '@/features/routines/model'

const cloud = vi.hoisted(() => ({ status: 'idle', pull: async () => {} }))
vi.mock('@/db/sync', () => ({
  syncNow: () => cloud.pull(),
  syncStore: { get: () => ({ status: cloud.status }) },
}))

const ME = 'user-1'
beforeEach(async () => {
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
  const routine = await finishOnboarding(GUEST, { name: 'Ana', goal: 'fuerza', days: 3 })
  expect(routine.days).toHaveLength(3)
  expect(await getRecord('profiles', GUEST, PROFILE_ID)).toMatchObject({ name: 'Ana', goal: 'fuerza' })
  expect(await getRecord('goals', GUEST, 'semana-entrenos')).toMatchObject({ target: 3 })
  const [saved] = await db.records('routines').toArray()
  expect((saved!.data as Routine).days.every((d) => d.exercises.length >= 4)).toBe(true)
  expect(await isNewUser(GUEST)).toBe(false)
})
