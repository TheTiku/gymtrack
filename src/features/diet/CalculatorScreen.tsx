import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { saveBodyEntry, useBodyEntries, type BodyEntry } from '@/features/body/model'
import { saveProfile, type Goal } from '@/features/profile/profile'
import { dayKey } from '@/lib/time'
import { fromKg, toKg } from '@/lib/units'
import { Button } from '@/ui/Button'
import { NumberInput } from '@/ui/NumberInput'
import { BackButton } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'
import { ACTIVITY, ageOf, calculateTargets, LIMITS, within, type Activity, type DietBody, type Sex } from './calculator'
import { MacroSummary, whole } from './MacroSummary'

export function CalculatorScreen() {
  const entries = useBodyEntries(useAccount().owner)
  return entries ? <Calculator entries={entries} /> : null
}

function Calculator({ entries }: { entries: BodyEntry[] }) {
  const { owner, profile } = useAccount()
  const { units, dietBody: saved } = profile
  const navigate = useNavigate()
  const lastWeight = entries.find((e) => e.values.peso)?.values.peso ?? null

  const [sex, setSex] = useState<Sex | null>(saved?.sex ?? null)
  const [age, setAge] = useState<number | null>(saved ? ageOf(saved.birthYear) : null)
  const [height, setHeight] = useState<number | null>(saved?.heightCm ?? null)
  const [weight, setWeight] = useState<number | null>(lastWeight)
  const [activity, setActivity] = useState<Activity>(saved?.activity ?? 'media')
  const [goal, setGoal] = useState<Goal>(profile.goal)
  const [busy, setBusy] = useState(false)

  const isMinor = age !== null && age >= 10 && age < LIMITS.age[0]
  const body: DietBody | null =
    sex && within(age, LIMITS.age) && within(height, LIMITS.heightCm)
      ? { sex, birthYear: new Date().getFullYear() - age, heightCm: height, activity }
      : null
  const targets = body && within(weight, LIMITS.weightKg) ? calculateTargets(body, weight, goal) : null

  async function save() {
    if (!body || !weight) return
    setBusy(true)
    if (weight !== lastWeight) {
      const date = dayKey(Date.now())
      const today = entries.find((e) => e.date === date)
      await saveBodyEntry(owner, { date, values: { ...today?.values, peso: weight } })
    }
    await saveProfile(owner, { dietBody: body, goal })
    navigate('/dietas', { replace: true })
  }

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to="/dietas" />
      <h1 className="mt-1 mb-6 text-2xl font-bold tracking-tight">Calcular calorías</h1>
      <div className="space-y-7">
        <div>
          <Segmented
            label="Sexo"
            value={sex ?? ('' as Sex)}
            onChange={setSex}
            options={[
              { value: 'mujer', label: 'Mujer' },
              { value: 'hombre', label: 'Hombre' },
            ]}
          />
          <p className="mt-2 text-sm text-pretty text-muted">
            La fórmula solo tiene estas dos versiones. Elige la que mejor se ajuste a tu cuerpo.
          </p>
        </div>

        <div>
          <div className="grid grid-cols-3 gap-3">
            <Labelled text="Edad">
              <NumberInput label="Edad en años" integer max={LIMITS.age[1]} placeholder={null} value={age} onChange={setAge} />
            </Labelled>
            <Labelled text="Altura (cm)">
              <NumberInput label="Altura en centímetros" integer max={LIMITS.heightCm[1]} placeholder={null} value={height} onChange={setHeight} />
            </Labelled>
            <Labelled text={`Peso (${units})`}>
              <NumberInput
                label={`Peso en ${units}`}
                max={Math.round(fromKg(LIMITS.weightKg[1], units))}
                placeholder={null}
                value={weight === null ? null : fromKg(weight, units)}
                onChange={(n) => setWeight(n === null ? null : toKg(n, units))}
              />
            </Labelled>
          </div>
          <p className="mt-2 text-sm text-muted">Si cambias el peso, se apunta también en Progreso.</p>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Actividad</legend>
          <div className="space-y-2">
            {(Object.keys(ACTIVITY) as Activity[]).map((id) => (
              <label
                key={id}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl bg-surface px-4 py-2 has-checked:outline-2 has-checked:outline-accent-ink"
              >
                <input
                  type="radio"
                  name="actividad"
                  className="size-5 shrink-0 accent-(--accent)"
                  checked={activity === id}
                  onChange={() => setActivity(id)}
                />
                <span>
                  <span className="block font-medium">{ACTIVITY[id].label}</span>
                  <span className="block text-sm text-muted">{ACTIVITY[id].hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <Segmented
            label="Objetivo"
            value={goal}
            onChange={setGoal}
            options={[
              { value: 'fuerza', label: 'Fuerza' },
              { value: 'hipertrofia', label: 'Hipertrofia' },
              { value: 'perdida_grasa', label: 'Perder grasa' },
            ]}
          />
          <p className="mt-2 text-sm text-muted">Es el mismo objetivo de tu perfil y tus entrenos.</p>
        </div>

        <section className="rounded-2xl bg-surface p-5" aria-live="polite">
          {targets ? (
            <>
              <MacroSummary values={targets} />
              <p className="mt-3 text-sm text-pretty text-muted">
                Para mantener tu peso necesitas unas {whole(targets.maintenance)} kcal.
                {targets.limit === 'bajo_peso' && ' Tu peso ya es bajo para tu altura, así que no se recortan calorías.'}
                {targets.limit === 'minimo' && ' No bajamos más: menos calorías no es recomendable sin ayuda profesional.'}
              </p>
            </>
          ) : (
            <p className="text-pretty text-muted">
              {isMinor
                ? 'Este cálculo es solo para adultos. Si eres menor de 18, pide consejo a un profesional.'
                : 'Completa tus datos para ver tus calorías y macros.'}
            </p>
          )}
        </section>
        <Button disabled={!targets} loading={busy} onClick={save}>
          Guardar
        </Button>
      </div>
    </main>
  )
}

const Labelled = ({ text, children }: { text: string; children: ReactNode }) => (
  <div>
    <p className="mb-1.5 text-sm font-medium" aria-hidden>
      {text}
    </p>
    {children}
  </div>
)
