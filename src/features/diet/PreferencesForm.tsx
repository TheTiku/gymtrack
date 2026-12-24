import { useAccount } from '@/app/account'
import { saveProfile } from '@/features/profile/profile'
import { Segmented } from '@/ui/Segmented'
import { EATING, EXCLUSIONS, type DietPreferences, type Eating, type Exclusion } from './dishes'

export const describePreferences = ({ eating, without, mealsPerDay }: DietPreferences) =>
  [EATING[eating], ...without.map((w) => EXCLUSIONS[w].toLowerCase()), `${mealsPerDay} comidas al día`].join(', ')

/** Lo que cada tipo de alimentación ya deja fuera. */
const IMPLIED: Record<Eating, Exclusion[]> = {
  todo: [],
  vegetariano: ['pescado', 'cerdo'],
  vegano: ['pescado', 'cerdo', 'huevo', 'lactosa'],
}

/** Se guarda al tocar cada opción. */
export function PreferencesForm({ value }: { value: DietPreferences }) {
  const { owner } = useAccount()
  const save = (patch: Partial<DietPreferences>) => void saveProfile(owner, { dietPreferences: { ...value, ...patch } })
  const implied = IMPLIED[value.eating]

  return (
    <div className="space-y-6">
      <Segmented
        label="Alimentación"
        value={value.eating}
        onChange={(eating) => save({ eating })}
        options={[
          { value: 'todo', label: 'De todo' },
          { value: 'vegetariano', label: 'Vegetariana' },
          { value: 'vegano', label: 'Vegana' },
        ]}
      />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Restricciones</legend>
        <div className="space-y-2">
          {(Object.keys(EXCLUSIONS) as Exclusion[]).map((id) => (
            <label
              key={id}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-raised px-4 font-medium has-disabled:cursor-default has-disabled:opacity-60"
            >
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-(--accent)"
                disabled={implied.includes(id)}
                checked={implied.includes(id) || value.without.includes(id)}
                onChange={(e) =>
                  save({ without: e.target.checked ? [...value.without, id] : value.without.filter((w) => w !== id) })
                }
              />
              {EXCLUSIONS[id]}
            </label>
          ))}
        </div>
      </fieldset>
      <Segmented
        label="Comidas al día"
        value={String(value.mealsPerDay)}
        onChange={(n) => save({ mealsPerDay: Number(n) as DietPreferences['mealsPerDay'] })}
        options={['3', '4', '5'].map((n) => ({ value: n, label: n }))}
      />
      <p className="text-sm text-pretty text-muted">
        Si tienes alergia o celiaquía, revisa siempre las etiquetas: un mismo alimento puede llevar trazas según la marca.
      </p>
    </div>
  )
}
