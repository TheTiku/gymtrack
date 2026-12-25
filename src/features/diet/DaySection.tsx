import { useState } from 'react'
import { CheckCheck, ChevronLeft, ChevronRight, Droplet, Minus, Plus, X } from 'lucide-react'
import { useAccount } from '@/app/account'
import { dayKey, useNow } from '@/lib/time'
import { Button } from '@/ui/Button'
import { Meter } from '@/ui/Meter'
import { Sheet } from '@/ui/Sheet'
import { AddFoodForm } from './AddFoodForm'
import type { Macros } from './calculator'
import { addEaten, addWater, useWater, mealItemId, mealToItem, removeEaten, totalOf, useFoodLog } from './log'
import { FavoriteButton } from './FavoriteButton'
import { MacroSummary, whole } from './MacroSummary'
import { SLOTS } from './plan'
import { CheckMark } from './ShoppingScreen'
import type { SavedPlan } from './store'

/** Lo que se ha comido en un día frente al objetivo. Empieza por hoy y deja corregir días pasados. */
export function DaySection({ target, plan }: { target: Macros; plan: SavedPlan | undefined }) {
  const { owner } = useAccount()
  const [daysAgo, setDaysAgo] = useState(0)
  const [adding, setAdding] = useState(false)
  const now = new Date(useNow(60_000))
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo)
  const date = dayKey(day)
  const eaten = useFoodLog(owner, date)
  if (!eaten) return null

  const meals = plan?.days[(day.getDay() + 6) % 7] ?? []
  const planned = new Set(meals.map(mealItemId))
  const others = eaten.filter((i) => !planned.has(i.id))
  const pending = meals.filter((meal) => !eaten.some((i) => i.id === mealItemId(meal)))
  const total = totalOf(eaten)
  const label = daysAgo === 0 ? 'Hoy' : daysAgo === 1 ? 'Ayer' : day.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' })

  return (
    <section className="mb-3 rounded-2xl bg-surface p-5" aria-label="Lo que has comido">
      <div className="-mt-2 mb-2 flex flex-wrap items-center justify-between">
        <h2 className="text-lg font-semibold first-letter:uppercase">{label}</h2>
        <div className="-mr-3 flex">
          <button
            type="button"
            aria-label="Día anterior"
            onClick={() => setDaysAgo((d) => d + 1)}
            className="grid size-11 place-items-center rounded-full"
          >
            <ChevronLeft size={22} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Día siguiente"
            disabled={daysAgo === 0}
            onClick={() => setDaysAgo((d) => d - 1)}
            className="grid size-11 place-items-center rounded-full disabled:opacity-30"
          >
            <ChevronRight size={22} aria-hidden />
          </button>
        </div>
      </div>

      <MacroSummary values={total} target={target} />
      <div className="mt-4">
        <Meter label="Calorías del día" value={total.kcal} max={target.kcal} />
      </div>
      <p className="mt-2 text-sm text-pretty text-muted" role="status">
        {remaining(total, target)}
      </p>

      {meals.length > 0 && (
        <ul className="mt-3 divide-y divide-line border-t border-line">
          {meals.map((meal) => {
            const id = mealItemId(meal)
            const logged = eaten.find((i) => i.id === id)
            const item = logged ?? mealToItem(meal)
            return (
              <li key={id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={!!logged}
                  onClick={() => void (logged ? removeEaten(owner, date, id) : addEaten(owner, date, item))}
                  className="flex min-h-14 w-full items-center gap-3 py-2.5 text-left"
                >
                  <CheckMark done={!!logged} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-muted">{SLOTS[meal.slot]}, {whole(item.kcal)} calorías</span>
                    <span className="block leading-snug font-medium text-pretty">{item.name}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {pending.length > 0 && (
        <Button className="mt-3" onClick={() => void addEaten(owner, date, ...pending.map(mealToItem))}>
          <CheckCheck size={20} aria-hidden />
          Marcar todo como comido
        </Button>
      )}
      {others.length > 0 && (
        <ul className="mt-3 divide-y divide-line border-t border-line">
          {others.map((item) => (
            <li key={item.id} className="flex min-h-14 items-center py-1.5">
              <CheckMark done />
              <span className="ml-3 min-w-0 flex-1">
                <span className="block text-sm text-muted">{whole(item.kcal)} calorías</span>
                <span className="block leading-snug font-medium break-words">{item.name}</span>
              </span>
              <FavoriteButton item={item} />
              <button
                type="button"
                aria-label={`Quitar ${item.name}`}
                onClick={() => void removeEaten(owner, date, item.id)}
                className="-mr-3 grid size-11 shrink-0 place-items-center rounded-full text-muted"
              >
                <X size={20} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Button variant="secondary" className="mt-3" onClick={() => setAdding(true)}>
        <Plus size={20} aria-hidden />
        {meals.length > 0 ? 'Añadir otra cosa' : 'Añadir comida'}
      </Button>

      <WaterRow date={date} />

      <Sheet open={adding} title="Añadir comida" tall onClose={() => setAdding(false)}>
        {adding && (
          <AddFoodForm
            onAdd={(item) => {
              void addEaten(owner, date, item)
              setAdding(false)
            }}
          />
        )}
      </Sheet>
    </section>
  )
}

/** Unos dos litros al día, con vasos de 250 ml. */
const GLASSES = 8

function WaterRow({ date }: { date: string }) {
  const { owner } = useAccount()
  const glasses = useWater(owner, date) ?? 0
  const button = 'grid size-12 shrink-0 place-items-center rounded-full bg-raised transition active:scale-95 disabled:opacity-40'
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
      <Droplet size={24} className="shrink-0 text-accent-ink" fill={glasses >= GLASSES ? 'currentColor' : 'none'} aria-hidden />
      <p className="flex-1" role="status">
        <span className="block font-medium">Agua</span>
        <span className="block text-sm text-muted">
          {glasses} de {GLASSES} vasos
        </span>
      </p>
      <button type="button" aria-label="Quitar un vaso de agua" disabled={glasses === 0} onClick={() => void addWater(owner, date, -1)} className={button}>
        <Minus size={22} aria-hidden />
      </button>
      <button type="button" aria-label="Añadir un vaso de agua" onClick={() => void addWater(owner, date, 1)} className={button}>
        <Plus size={22} aria-hidden />
      </button>
    </div>
  )
}

function remaining(total: Macros, target: Macros) {
  const kcal = Math.round(target.kcal - total.kcal)
  const protein = Math.round(target.protein - total.protein)
  if (kcal < 0) return `Has pasado tu objetivo en ${whole(-kcal)} calorías.`
  return protein > 0 ? `Te quedan ${whole(kcal)} calorías y ${whole(protein)} g de proteína.` : `Te quedan ${whole(kcal)} calorías. Proteína cumplida.`
}
