import { useAccount } from '@/app/account'
import type { Macros } from './calculator'

export const whole = (n: number) => Math.round(n).toLocaleString('es-ES')

/** Calorías y, en la vista completa, macros; con objetivo, "lo que hay / lo que toca". */
export function MacroSummary({ values, target }: { values: Macros; target?: Macros }) {
  const { expert } = useAccount().profile
  const rows: [string, number, number | undefined][] = [
    ['Proteína', values.protein, target?.protein],
    ['Hidratos', values.carbs, target?.carbs],
    ['Grasa', values.fat, target?.fat],
  ]
  return (
    <div>
      <p>
        <span className="font-mono text-3xl font-bold">{whole(values.kcal)}</span>{' '}
        <span className="text-muted">{target ? `de ${whole(target.kcal)} calorías` : 'calorías al día'}</span>
      </p>
      {expert && <dl className="mt-3 grid grid-cols-3 gap-1">
        {rows.map(([label, value, goal]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-sm whitespace-nowrap text-muted">
              {label}
              {target && ', g'}
            </dt>
            <dd className="font-mono font-bold whitespace-nowrap">
              {whole(value)}
              {goal === undefined ? ' g' : <span className="font-normal text-muted">/{whole(goal)}</span>}
            </dd>
          </div>
        ))}
      </dl>}
    </div>
  )
}
