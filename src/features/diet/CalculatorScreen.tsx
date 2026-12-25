import { useState, type ReactNode } from 'react'
import { useAccount } from '@/app/account'
import { saveBodyEntry, useBodyEntries, type BodyEntry } from '@/features/body/model'
import { saveProfile, type Goal } from '@/features/profile/profile'
import { useGoals } from '@/features/progress/goals'
import { dayKey } from '@/lib/time'
import { fromKg, toKg } from '@/lib/units'
import { Button } from '@/ui/Button'
import { NumberInput } from '@/ui/NumberInput'
import { useGoBack } from '@/ui/navigation'
import { BackButton } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'
import { ACTIVITY, activityFor, ageOf, bodyDataProblem, calculateTargets, heightInCm, LIMITS, within, type Activity, type DietBody, type Sex } from './calculator'
import { MacroSummary, whole } from './MacroSummary'

export function CalculatorScreen() {
  const { owner } = useAccount()
  const entries = useBodyEntries(owner)
  const goals = useGoals(owner)
  if (!entries || !goals) return null
  const days = goals.find((g) => g.period === 'semana' && g.metric === 'entrenos')?.target
  return <Calculator entries={entries} usual={activityFor(days)} />
}

/** `usual`: la actividad que encaja con los días que dijo que iba a entrenar. */
function Calculator({ entries, usual }: { entries: BodyEntry[]; usual: Activity }) {
  const { owner, profile } = useAccount()
  const { units, dietBody: saved } = profile
  const goBack = useGoBack('/dietas')
  const lastWeight = entries.find((e) => e.values.peso)?.values.peso ?? null

  const [sex, setSex] = useState<Sex | null>(saved?.sex ?? null)
  const [age, setAge] = useState<number | null>(saved ? ageOf(saved.birthYear) : null)
  const [height, setHeight] = useState<number | null>(saved?.heightCm ?? null)
  const [weight, setWeight] = useState<number | null>(lastWeight)
  const [activity, setActivity] = useState<Activity>(saved?.activity ?? usual)
  const [goal, setGoal] = useState<Goal>(profile.goal)
  const [busy, setBusy] = useState(false)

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
    goBack()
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
            Elige el que mejor se ajuste a tu cuerpo: el cálculo solo tiene estos dos.
          </p>
        </div>

        <div>
          <div className="grid grid-cols-3 items-end gap-3">
            <Labelled text="Edad">
              <NumberInput label="Edad en años" integer max={LIMITS.age[1]} placeholder={null} value={age} onChange={setAge} />
            </Labelled>
            <Labelled text="Altura (cm)">
              <NumberInput label="Altura en centímetros" max={LIMITS.heightCm[1]} placeholder={null} value={height} onChange={(h) => setHeight(h === null ? null : heightInCm(h))} />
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
          {lastWeight !== null && weight !== null && weight !== lastWeight && (
            <p className="mt-2 text-sm text-muted">El peso nuevo se apuntará también en Progreso.</p>
          )}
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
              { value: 'fuerza', label: 'Más fuerza' },
              { value: 'hipertrofia', label: 'Más músculo' },
              { value: 'perdida_grasa', label: 'Perder grasa' },
            ]}
          />
          {goal !== profile.goal && <p className="mt-2 text-sm text-muted">También cambiará en tu perfil y en tus entrenos.</p>}
        </div>

        <section className="rounded-2xl bg-surface p-5" aria-live="polite">
          {targets ? (
            <>
              <MacroSummary values={targets} />
              <p className="mt-3 text-sm text-pretty text-muted">
                Para mantener tu peso necesitas unas {whole(targets.maintenance)} calorías.
                {targets.limit === 'bajo_peso' && ' Tu peso ya es bajo para tu altura, así que no se recortan calorías.'}
                {targets.limit === 'minimo' && ' No bajamos más: menos calorías no es recomendable sin ayuda profesional.'}
              </p>
            </>
          ) : (
            <p className="text-pretty text-muted">
              {bodyDataProblem(age, height, weight) ?? 'Completa tus datos para ver tus calorías.'}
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
