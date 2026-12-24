import { useEffect, useRef, useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import type { Macros } from './calculator'
import { getDish } from './dishes'
import { getFood } from './foods'
import { MacroSummary, whole } from './MacroSummary'
import { dayMacros, formatItem, macrosOf, SLOTS, WEEK_DAYS, type Meal } from './plan'

interface Props {
  days: Meal[][]
  target: Macros
  /** Sin él, el plan es solo de lectura. */
  onSwap?: (day: number, meal: number) => void
}

/** Plan semanal, un día cada vez. Empieza por hoy. */
export function WeekView({ days, target, onSwap }: Props) {
  const [day, setDay] = useState(() => (new Date().getDay() + 6) % 7)
  const meals = days[day] ?? []
  const row = useRef<HTMLDivElement>(null)

  // El día elegido se ve siempre, aunque quede fuera de la primera pantalla.
  useEffect(() => {
    const box = row.current!
    const chip = box.children[day] as HTMLElement
    box.scrollLeft = chip.offsetLeft - box.offsetLeft - box.clientWidth / 3
  }, [day])

  return (
    <>
      <div ref={row} className="-mr-5 flex gap-2 overflow-x-auto pr-5 [scrollbar-width:none]" role="group" aria-label="Día">
        {WEEK_DAYS.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === day}
            aria-label={name}
            onClick={() => setDay(i)}
            className={`min-h-11 shrink-0 rounded-full px-4 font-medium ${i === day ? 'bg-accent text-on-accent' : 'bg-raised'}`}
          >
            {name.slice(0, 3)}
          </button>
        ))}
      </div>

      <section className="mt-4 rounded-2xl bg-surface p-5" aria-label={`Total del ${WEEK_DAYS[day]!.toLowerCase()}`}>
        <MacroSummary values={dayMacros(meals)} target={target} />
      </section>

      <div className="mt-3 space-y-3">
        {meals.map((meal, i) => (
          <section key={meal.slot} className="rounded-2xl bg-surface p-5">
            <div className="flex justify-between gap-4 text-sm text-muted">
              <p>{SLOTS[meal.slot]}</p>
              <p className="font-mono">{whole(macrosOf(meal.items).kcal)} kcal</p>
            </div>
            <h2 className="mt-0.5 text-lg leading-snug font-semibold text-pretty">{getDish(meal.dishId)?.name ?? 'Plato'}</h2>
            <ul className="mt-3 space-y-1.5">
              {meal.items.map((item) => (
                <li key={item.food} className="flex justify-between gap-4">
                  <span>{getFood(item.food)?.name ?? item.food}</span>
                  <span className="shrink-0 text-right font-mono text-sm leading-6 font-medium">{formatItem(item)}</span>
                </li>
              ))}
            </ul>
            {onSwap && (
              <button
                type="button"
                onClick={() => onSwap(day, i)}
                aria-label={`Cambiar plato: ${SLOTS[meal.slot]}`}
                className="mt-2 -mb-2 flex min-h-11 items-center gap-2 text-sm font-semibold"
              >
                <ArrowLeftRight size={18} aria-hidden />
                Cambiar plato
              </button>
            )}
          </section>
        ))}
      </div>
      <p className="mt-3 text-sm text-pretty text-muted">
        Cantidades en crudo, salvo legumbres y conservas, que van cocidas y escurridas. Los valores nutricionales son aproximados.
      </p>
    </>
  )
}
