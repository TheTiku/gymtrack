import { useLiveQuery } from 'dexie-react-hooks'
import { useAccount } from '@/app/account'
import { db, deleteRecord, updateRecord } from '@/db/local'
import { useBodyEntries } from '@/features/body/model'
import type { Profile } from '@/features/profile/profile'
import { calculateTargets, type Targets } from './calculator'
import { DEFAULT_PREFERENCES } from './dishes'
import type { MealPlan } from './plan'

export type SavedPlan = MealPlan & { id: string }

/** Datos de dieta del usuario; undefined mientras se leen. Sin datos o sin peso, targets es null. */
export function useDiet() {
  const { owner, profile } = useAccount()
  const entries = useBodyEntries(owner)
  if (!entries) return undefined
  const weight = entries.find((e) => e.values.peso)?.values.peso ?? null
  const targets: Targets | null =
    profile.dietBody && weight ? calculateTargets(profile.dietBody, weight, profile.goal) : null
  return { weight, targets, preferences: profile.dietPreferences ?? DEFAULT_PREFERENCES }
}

export function useMealPlans(owner: string): SavedPlan[] | undefined {
  return useLiveQuery(async () => {
    const records = await db.records('meal_plans').where('owner').equals(owner).toArray()
    return records
      .filter((r) => !r.deleted)
      .map((r) => ({ ...(r.data as MealPlan), id: r.id }))
      .sort((a, b) => b.createdAt - a.createdAt)
  }, [owner])
}

/** El plan que se sigue: el elegido o, si no, el más reciente. */
export const currentPlan = (plans: SavedPlan[], { dietPlan }: Profile): SavedPlan | undefined =>
  plans.find((p) => p.id === dietPlan) ?? plans[0]

export async function createMealPlan(owner: string, plan: MealPlan) {
  const id = crypto.randomUUID()
  await updateRecord<MealPlan>('meal_plans', owner, id, () => plan)
  return id
}
export const changeMealPlan = (owner: string, id: string, change: (plan: MealPlan) => MealPlan) =>
  // Si se borró mientras tanto en otro dispositivo, no hay nada que cambiar.
  updateRecord<MealPlan>('meal_plans', owner, id, (plan) => change(plan!))
export const deleteMealPlan = (owner: string, id: string) => deleteRecord('meal_plans', owner, id)
