import { useState } from 'react'
import { ChevronLeft, Minus, Plus } from 'lucide-react'
import { useAccount } from '@/app/account'
import { formatNumber } from '@/lib/units'
import { hasWords, plain } from '@/lib/text'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { NumberInput } from '@/ui/NumberInput'
import { Segmented } from '@/ui/Segmented'
import { FavoriteButton } from './FavoriteButton'
import { DRY, FOODS, getFood, type FoodId } from './foods'
import { useRecentFoods, type EatenItem } from './log'
import { whole } from './MacroSummary'
import { formatItem, macrosOf } from './plan'

const NONE: EatenItem[] = []
type Mode = 'lista' | 'mano'
interface Props {
  onAdd: (item: EatenItem) => void
}

const FOOD_IDS = (Object.keys(FOODS) as FoodId[]).sort((a, b) => FOODS[a].name.localeCompare(FOODS[b].name, 'es'))

export function AddFoodForm({ onAdd }: Props) {
  const [mode, setMode] = useState<Mode>('lista')
  return (
    <div className="space-y-5">
      <Segmented
        label="Cómo añadirlo"
        hideLabel
        value={mode}
        onChange={setMode}
        options={[
          { value: 'lista', label: 'De la lista' },
          { value: 'mano', label: 'Escribir calorías' },
        ]}
      />
      {mode === 'lista' ? <FromList onAdd={onAdd} /> : <ByHand onAdd={onAdd} />}
    </div>
  )
}

function FromList({ onAdd }: Props) {
  const { owner, profile } = useAccount()
  const saved = profile.favoriteFoods ?? NONE
  const recent = useRecentFoods(owner, saved)
  const [query, setQuery] = useState('')
  const [food, setFood] = useState<FoodId | null>(null)
  const [grams, setGrams] = useState<number | null>(null)
  const [byGrams, setByGrams] = useState(false)

  if (food) {
    const { name, unit } = getFood(food)!
    const macros = macrosOf([{ food, grams: grams ?? 0 }])
    return (
      <div className="space-y-5">
        <button type="button" onClick={() => setFood(null)} className="-ml-1 flex min-h-11 items-center gap-1 font-medium">
          <ChevronLeft size={20} aria-hidden />
          Elegir otro
        </button>
        <div>
          <h3 className="text-lg font-semibold">{name}</h3>
          {unit && (
            <p className="text-sm text-muted">
              Un{unit.one.endsWith('a') ? 'a' : ''} {unit.one}: {unit.grams} g
            </p>
          )}
          {DRY.has(food) && <p className="text-sm text-muted">Pesado sin cocer.</p>}
        </div>
        {unit && !byGrams ? (
          <Units unit={unit} grams={grams ?? unit.grams} onChange={setGrams} onGrams={() => setByGrams(true)} />
        ) : (
          <Amount label="Gramos" value={grams} max={5000} onChange={setGrams} />
        )}
        <p className="text-muted" aria-live="polite">
          {whole(macros.kcal)} calorías, {whole(macros.protein)} g de proteína
        </p>
        <Button
          disabled={(grams ?? 0) < 1}
          onClick={() => onAdd({ id: crypto.randomUUID(), name: `${name}, ${formatItem({ food, grams: grams! })}`, ...macros })}
        >
          Añadir
        </Button>
      </div>
    )
  }

  const matches = (name: string) => hasWords(plain(name), query)
  const favorites = saved.filter((item) => matches(item.name))
  const again = recent.filter((item) => matches(item.name))
  const found = FOOD_IDS.filter((id) => matches(FOODS[id].name))
  return (
    <div>
      <Field label="Buscar alimento" type="search" enterKeyHint="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <SavedFoods title="Favoritas" items={favorites} onAdd={onAdd} />
      <SavedFoods
        title="Recientes"
        hint={saved.length === 0 && 'Toca la estrella de lo que comas a menudo para tenerlo siempre arriba.'}
        items={again}
        onAdd={onAdd}
      />
      {favorites.length + again.length > 0 && found.length > 0 && <h3 className="mt-5 text-sm font-medium text-muted">Todos los alimentos</h3>}
      {found.length + favorites.length + again.length === 0 && (
        <p className="mt-4 text-pretty text-muted">No está en la lista. Puedes añadirlo en «Escribir calorías».</p>
      )}
      <ul className="mt-2 divide-y divide-line">
        {found.map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => {
                setFood(id)
                setByGrams(false)
                setGrams(getFood(id)?.unit?.grams ?? 100)
              }}
              className="min-h-14 w-full py-2 text-left"
            >
              <span className="block leading-snug font-medium break-words">{FOODS[id].name}</span>
              <span className="block text-sm text-muted">{formatNumber(FOODS[id].per100[0])} calorías en 100 g{DRY.has(id) && ' sin cocer'}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Comidas ya apuntadas antes: un toque las añade a hoy. */
function SavedFoods({ title, hint, items, onAdd }: { title: string; hint?: string | false; items: EatenItem[] } & Props) {
  if (items.length === 0) return null
  return (
    <section>
      <h3 className="mt-5 text-sm font-medium text-muted">{title}</h3>
      {hint && <p className="mt-1 text-sm text-pretty text-muted">{hint}</p>}
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="flex items-center">
            <button
              type="button"
              aria-label={`Añadir ${item.name}, ${whole(item.kcal)} calorías`}
              onClick={() => onAdd({ ...item, id: crypto.randomUUID() })}
              className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2 text-left"
            >
              <Plus size={22} className="shrink-0 text-accent-ink" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-medium break-words">{item.name}</span>
                <span className="block text-sm text-muted">{whole(item.kcal)} calorías</span>
              </span>
            </button>
            <FavoriteButton item={item} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Contar piezas, cucharadas o rebanadas: nadie pesa una manzana. */
function Units({ unit, grams, onChange, onGrams }: { unit: { grams: number; one: string; many: string }; grams: number; onChange: (grams: number) => void; onGrams: () => void }) {
  const count = grams / unit.grams
  const button = 'grid size-14 shrink-0 place-items-center rounded-full bg-raised transition active:scale-95 disabled:opacity-40'
  return (
    <div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Quitar uno" disabled={count <= 1} onClick={() => onChange(grams - unit.grams)} className={button}>
          <Minus size={24} aria-hidden />
        </button>
        <p className="min-w-0 flex-1 text-center text-xl font-semibold break-words" role="status">
          {count} {count === 1 ? unit.one : unit.many}
        </p>
        <button type="button" aria-label="Añadir uno" disabled={count >= 50} onClick={() => onChange(grams + unit.grams)} className={button}>
          <Plus size={24} aria-hidden />
        </button>
      </div>
      <button type="button" onClick={onGrams} className="mt-2 min-h-11 w-full font-medium text-muted">
        Prefiero escribir los gramos
      </button>
    </div>
  )
}

function ByHand({ onAdd }: Props) {
  const { expert } = useAccount().profile
  const [name, setName] = useState('')
  const [values, setValues] = useState<Record<'kcal' | 'protein' | 'carbs' | 'fat', number | null>>({
    kcal: null,
    protein: null,
    carbs: null,
    fat: null,
  })
  const set = (key: keyof typeof values) => (value: number | null) => setValues((v) => ({ ...v, [key]: value }))
  return (
    <div className="space-y-5">
      <Field label="Qué has comido" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      <Amount label="Calorías" value={values.kcal} max={9999} onChange={set('kcal')} />
      {expert ? (
        <>
          <div className="grid grid-cols-3 gap-2">
            <Amount label="Proteína, g" value={values.protein} max={999} onChange={set('protein')} />
            <Amount label="Hidratos, g" value={values.carbs} max={999} onChange={set('carbs')} />
            <Amount label="Grasa, g" value={values.fat} max={999} onChange={set('fat')} />
          </div>
          <p className="text-sm text-muted">Solo hacen falta las calorías.</p>
        </>
      ) : (
        <Amount label="Proteína en gramos (opcional)" value={values.protein} max={999} onChange={set('protein')} />
      )}
      <Button
        disabled={(values.kcal ?? 0) < 1}
        onClick={() =>
          onAdd({
            id: crypto.randomUUID(),
            name: name.trim() || 'Otra comida',
            kcal: values.kcal!,
            protein: values.protein ?? 0,
            carbs: values.carbs ?? 0,
            fat: values.fat ?? 0,
          })
        }
      >
        Añadir
      </Button>
    </div>
  )
}

interface AmountProps {
  label: string
  value: number | null
  max: number
  onChange: (value: number | null) => void
}
const Amount = ({ label, ...rest }: AmountProps) => (
  <div>
    <p className="mb-1.5 text-sm font-medium" aria-hidden>
      {label}
    </p>
    <NumberInput label={label} placeholder={null} {...rest} />
  </div>
)
