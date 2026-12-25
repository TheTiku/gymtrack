import { useMemo, useState } from 'react'
import { Check, ChevronRight, RefreshCw, ShoppingCart, SquarePen, Trash2 } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { saveProfile } from '@/features/profile/profile'
import { GOAL_LABEL } from '@/features/routines/generator'
import { SaveBar } from '@/features/routines/RoutineScreen'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { BackButton } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'
import { Sheet } from '@/ui/Sheet'
import type { Macros } from './calculator'
import { dishesFor, fits, getDish, type DietPreferences, type Dish } from './dishes'
import { whole } from './MacroSummary'
import { adaptDays, generatePlan, kindOf, macrosOf, sameMeal, swapDish, swapInWeek, WEEK_DAYS, type Meal, type MealPlan } from './plan'
import { PreferencesRow } from './PreferencesForm'
import { changeMealPlan, createMealPlan, currentPlan, deleteMealPlan, useDiet, useMealPlans } from './store'
import { DIET_TEMPLATES, planFromTemplate, templateMenus } from './templates'
import { WeekView } from './WeekView'

const page = 'enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))]'

const macrosOnly = ({ kcal, protein, carbs, fat }: Macros): Macros => ({ kcal, protein, carbs, fat })

/** Se vuelve a la pantalla desde la que se entró. */
const useBack = () => (useLocation().state as { from?: string } | null)?.from ?? '/dietas'

function useSavePlan() {
  const { owner } = useAccount()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  return {
    busy,
    save: async (plan: MealPlan) => {
      setBusy(true)
      const id = await createMealPlan(owner, plan)
      // Quien guarda un plan nuevo quiere seguirlo.
      await saveProfile(owner, { dietPlan: id })
      navigate(`/dietas/plan/${id}`, { replace: true })
    },
  }
}

export function GeneratePlanScreen() {
  const diet = useDiet()
  if (!diet) return null
  return diet.targets ? (
    <Proposal target={macrosOnly(diet.targets)} preferences={diet.preferences} />
  ) : (
    <Navigate to="/dietas/calculadora" replace />
  )
}

function Proposal({ target, preferences }: { target: Macros; preferences: DietPreferences }) {
  const { goal } = useAccount().profile
  const back = useBack()
  const { save, busy } = useSavePlan()
  const [seed, setSeed] = useState(() => Date.now())
  const plan = useMemo<MealPlan>(
    () => ({ name: `${GOAL_LABEL[goal]}, ${whole(target.kcal)} calorías`, ...generatePlan(target, preferences, seed) }),
    [seed, target.kcal, preferences],
  )
  return (
    <main className={`${page} pb-32`}>
      <BackButton to={back} />
      <h1 className="mt-1 text-2xl font-bold tracking-tight">Tu plan semanal</h1>
      <p className="mt-1 mb-4 text-pretty text-muted">
        Varios días repiten menú: cocinas una vez y la compra es más corta. Cuando lo guardes podrás cambiar los platos.
      </p>
      <PreferencesRow value={preferences} className="mb-3" />
      <Button variant="secondary" className="mb-5" onClick={() => setSeed((s) => s + 1)}>
        <RefreshCw size={20} aria-hidden />
        Otra propuesta
      </Button>
      <WeekView days={plan.days} target={target} />
      <SaveBar label="Guardar plan" busy={busy} onSave={() => void save(plan)} />
    </main>
  )
}

export function DietTemplateScreen() {
  const back = useBack()
  const diet = useDiet()
  const { id } = useParams()
  const { save, busy } = useSavePlan()
  const template = DIET_TEMPLATES.find((t) => t.id === id)
  const kcal = diet?.targets?.kcal
  const plan = useMemo(
    () => (template && diet?.targets ? planFromTemplate(template, macrosOnly(diet.targets), diet.preferences) : null),
    [template, kcal],
  )
  if (!diet) return null
  if (!template) return <Navigate to="/dietas" replace />
  if (!plan) return <Navigate to="/dietas/calculadora" replace />
  const adapted = templateMenus(template).flat().some((m) => !fits(getDish(m.dishId)!, diet.preferences))

  return (
    <main className={`${page} pb-32`}>
      <BackButton to={back} />
      <h1 className="mt-1 text-2xl font-bold tracking-tight">{template.name}</h1>
      <p className="mt-1 mb-5 text-pretty text-muted">
        {template.summary} Las cantidades están ajustadas a ti
        {adapted ? ' y hemos cambiado los platos que no encajan con tus preferencias.' : '.'}
      </p>
      <WeekView days={plan.days} target={plan.target} />
      <SaveBar label="Usar este plan" busy={busy} onSave={() => void save(plan)} />
    </main>
  )
}

export function PlanScreen() {
  const back = useBack()
  const { owner, profile } = useAccount()
  const { id } = useParams()
  const diet = useDiet()
  const plans = useMealPlans(owner)
  const [swapping, setSwapping] = useState<{ day: number; meal: number } | null>(null)
  const [menu, setMenu] = useState<'options' | 'delete' | null>(null)
  const [name, setName] = useState('')
  if (!diet || !plans) return null
  const plan = plans.find((p) => p.id === id)
  if (!plan) return <Navigate to="/dietas" replace />

  const { targets, preferences } = diet
  const outdated =
    targets &&
    (Math.abs(targets.kcal / plan.target.kcal - 1) > 0.03 ||
      Math.abs(targets.protein / plan.target.protein - 1) > 0.05 ||
      plan.days.some(
        (day) =>
          day.length !== preferences.mealsPerDay ||
          day.some((m) => {
            const dish = getDish(m.dishId)
            return dish && !fits(dish, preferences)
          }),
      ))

  return (
    <main className={`${page} pb-12`}>
      <div className="flex items-center justify-between">
        <BackButton to={back} />
        <button
          type="button"
          onClick={() => {
            setName(plan.name)
            setMenu('options')
          }}
          aria-label="Cambiar nombre o borrar plan"
          className="-mr-3 grid size-11 place-items-center rounded-full"
        >
          <SquarePen size={22} aria-hidden />
        </button>
      </div>
      <h1 className="mt-1 mb-5 text-2xl font-bold tracking-tight text-balance">{plan.name}</h1>

      {plans.length > 1 &&
        (plan === currentPlan(plans, profile) ? (
          <p className="mb-5 flex items-center gap-2 font-medium text-accent-ink" role="status">
            <Check size={20} strokeWidth={3} aria-hidden />
            Es el plan que sigues ahora
          </p>
        ) : (
          <Button className="mb-5" onClick={() => void saveProfile(owner, { dietPlan: plan.id })}>
            Seguir este plan
          </Button>
        ))}

      {outdated && (
        <section className="mb-5 rounded-2xl border border-line p-5">
          <p className="mb-4 text-pretty">Tus calorías o tus preferencias han cambiado desde que creaste este plan.</p>
          <Button
            variant="secondary"
            onClick={() =>
              void changeMealPlan(owner, plan.id, (p) => ({
                ...p,
                target: macrosOnly(targets),
                days: adaptDays(p.days, targets, preferences),
              }))
            }
          >
            Ajustar plan
          </Button>
        </section>
      )}

      <Link
        to={`/dietas/plan/${plan.id}/compra`}
        className="mb-5 flex min-h-14 items-center gap-3 rounded-2xl bg-surface px-5 font-semibold"
      >
        <ShoppingCart size={22} className="text-accent-ink" aria-hidden />
        <span className="flex-1">Lista de la compra</span>
        <ChevronRight size={20} className="text-muted" aria-hidden />
      </Link>

      <WeekView days={plan.days} target={plan.target} onSwap={(day, meal) => setSwapping({ day, meal })} />

      <Sheet open={swapping !== null} title="Cambiar plato" tall onClose={() => setSwapping(null)}>
        {swapping && (
          <SwapList
            days={plan.days}
            day={swapping.day}
            index={swapping.meal}
            preferences={preferences}
            onPick={(dish, everyDay) => {
              void changeMealPlan(owner, plan.id, (p) => ({ ...p, days: swapInWeek(p.days, swapping.day, swapping.meal, dish, everyDay) }))
              setSwapping(null)
            }}
          />
        )}
      </Sheet>

      <Sheet open={menu === 'options'} title="Tu plan" onClose={() => setMenu(null)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            void changeMealPlan(owner, plan.id, (p) => ({ ...p, name: name.trim() || p.name })).then(() => setMenu(null))
          }}
        >
          <Field label="Nombre" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          <Button type="submit">Guardar nombre</Button>
          <Button type="button" variant="ghost" className="text-danger!" onClick={() => setMenu('delete')}>
            <Trash2 size={20} aria-hidden />
            Borrar plan
          </Button>
        </form>
      </Sheet>

      <Sheet open={menu === 'delete'} title="¿Seguro?" onClose={() => setMenu(null)}>
        <p className="mb-5 text-pretty text-muted">Se borrará el plan «{plan.name}».</p>
        <div className="space-y-3">
          <Button variant="danger" onClick={() => void deleteMealPlan(owner, plan.id)}>
            Sí, borrar plan
          </Button>
          <Button variant="secondary" onClick={() => setMenu(null)}>
            Cancelar
          </Button>
        </div>
      </Sheet>
    </main>
  )
}

interface SwapProps {
  days: Meal[][]
  day: number
  index: number
  preferences: DietPreferences
  onPick: (dish: Dish, everyDay: boolean) => void
}

/** Alternativas ya ajustadas a las calorías de esa comida, con las de macros más parecidos primero. */
function SwapList({ days, day, index, preferences, onPick }: SwapProps) {
  const meal = days[day]![index]!
  const repeated = days.filter((d) => d.some((m) => sameMeal(m, meal)))
  const [scope, setScope] = useState<'todos' | 'uno'>('todos')
  const everyDay = repeated.length > 1 && scope === 'todos'
  const options = useMemo(() => {
    const { protein } = macrosOf(meal.items)
    return dishesFor(kindOf(meal.slot), preferences)
      .filter((d) => !(everyDay ? repeated : [days[day]!]).flat().some((m) => m.dishId === d.id))
      .map((dish) => ({ dish, macros: macrosOf(swapDish(meal, dish).items) }))
      .sort((a, b) => Math.abs(a.macros.protein - protein) - Math.abs(b.macros.protein - protein))
  }, [everyDay])
  return (
    <>
      {repeated.length > 1 && (
        <Segmented
          label="Este plato sale varios días. ¿Dónde lo cambias?"
          value={scope}
          onChange={setScope}
          options={[
            { value: 'todos', label: `Los ${repeated.length} días` },
            { value: 'uno', label: `Solo el ${WEEK_DAYS[day]!.toLowerCase()}` },
          ]}
        />
      )}
      <ul className="mt-2 divide-y divide-line">
        {options.map(({ dish, macros }) => (
          <li key={dish.id}>
            <button type="button" onClick={() => onPick(dish, everyDay)} className="flex min-h-16 w-full items-center gap-3 py-2.5 text-left">
              <span className="flex-1">
                <span className="block font-medium text-pretty">{dish.name}</span>
                <span className="block text-sm text-muted">
                  {whole(macros.kcal)} calorías, {whole(macros.protein)} g de proteína
                </span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
