import { Check } from 'lucide-react'
import { Navigate, useParams } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { Button } from '@/ui/Button'
import { BackButton } from '@/ui/Page'
import { getFood, type FoodId } from './foods'
import { formatAmount, shoppingList } from './shopping'
import { changeMealPlan, useMealPlans } from './store'

export function ShoppingScreen() {
  const { owner } = useAccount()
  const { id } = useParams()
  const plans = useMealPlans(owner)
  if (!plans) return null
  const plan = plans.find((p) => p.id === id)
  if (!plan) return <Navigate to="/dietas" replace />

  const aisles = shoppingList(plan.days)
  const bought = new Set(plan.bought)
  const foods = aisles.flatMap(({ items }) => items.map((i) => i.food))
  const left = foods.filter((food) => !bought.has(food)).length
  const toggle = (food: FoodId) =>
    void changeMealPlan(owner, plan.id, ({ bought = [], ...p }) => ({
      ...p,
      bought: bought.includes(food) ? bought.filter((f) => f !== food) : [...bought, food],
    }))

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to={`/dietas/plan/${plan.id}`} />
      <h1 className="mt-1 text-2xl font-bold tracking-tight">Lista de la compra</h1>
      <p className="mt-1 text-pretty text-muted">Para una semana de «{plan.name}».</p>
      <p className="mt-3 font-medium" role="status">
        {left === 0 ? 'Ya lo tienes todo' : left === 1 ? 'Falta 1 producto' : `Faltan ${left} productos`}
      </p>

      {aisles.map(({ aisle, items }) => (
        <section key={aisle} className="mt-6">
          <h2 className="mb-2 font-semibold">{aisle}</h2>
          <ul className="divide-y divide-line rounded-2xl bg-surface px-4">
            {items.map((item) => {
              const done = bought.has(item.food)
              return (
                <li key={item.food}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    onClick={() => toggle(item.food)}
                    className="flex min-h-13 w-full items-center gap-3 py-2 text-left"
                  >
                    <CheckMark done={done} />
                    <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3">
                      <span className={`${done ? 'text-muted line-through' : 'font-medium'}`}>
                        {getFood(item.food)?.name ?? item.food}
                      </span>
                      <span className="text-sm text-muted">{formatAmount(item)}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      {left < foods.length && (
        <Button
          variant="secondary"
          className="mt-6"
          onClick={() => void changeMealPlan(owner, plan.id, ({ bought: _, ...p }) => p)}
        >
          Desmarcar todo
        </Button>
      )}
      <p className="mt-4 text-sm text-pretty text-muted">
        Pesos en crudo. Legumbres y conservas, ya cocidas y escurridas: los botes pesan algo más.
      </p>
    </main>
  )
}

export const CheckMark = ({ done }: { done: boolean }) => (
  <span
    aria-hidden
    className={`grid size-6 shrink-0 place-items-center rounded-md ${done ? 'bg-accent text-on-accent' : 'border border-control'}`}
  >
    {done && <Check size={16} strokeWidth={3} />}
  </span>
)
