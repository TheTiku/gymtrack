import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { EQUIPMENT, type Equipment } from '@/features/exercises/catalog'
import { PLACE_EQUIPMENT } from '@/features/onboarding/answers'
import type { Goal } from '@/features/profile/profile'
import { useGoals } from '@/features/progress/goals'
import { useWorkouts } from '@/features/workout/model'
import { Button } from '@/ui/Button'
import { BackButton } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'
import { DayPreview } from './DayPreview'
import { generateRoutine, type Level } from './generator'
import { createRoutine, useRoutines, type Routine } from './model'
import { SaveBar } from './RoutineScreen'
import { usualLevel, usualPlace } from './usual'

const OPTIONAL_EQUIPMENT = (Object.keys(EQUIPMENT) as Equipment[]).filter((e) => e !== 'corporal')

/** Parte de lo que ya se sabe: sus días, su material y lo que lleva entrenado. */
export default function GeneratorScreen() {
  const { owner, profile } = useAccount()
  const goals = useGoals(owner)
  const routines = useRoutines(owner)
  const workouts = useWorkouts(owner)
  if (!goals || !routines || !workouts) return null
  const target = goals.find((g) => g.period === 'semana' && g.metric === 'entrenos')?.target ?? 3
  return (
    <Generator
      usual={{
        days: Math.min(6, Math.max(2, target)),
        level: usualLevel(profile.expert, workouts.length),
        equipment: PLACE_EQUIPMENT[usualPlace(routines)],
      }}
    />
  )
}

function Generator({ usual }: { usual: { days: number; level: Level; equipment: Equipment[] } }) {
  const { owner, profile } = useAccount()
  const navigate = useNavigate()
  const [goal, setGoal] = useState<Goal>(profile.goal)
  const [days, setDays] = useState(String(usual.days))
  const [level, setLevel] = useState<Level>(usual.level)
  const [equipment, setEquipment] = useState<Equipment[]>(usual.equipment)
  const [result, setResult] = useState<Routine | null>(null)
  const [busy, setBusy] = useState(false)

  if (result)
    return (
      <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-32">
        <h1 className="text-2xl font-bold tracking-tight">Tu rutina</h1>
        <p className="mt-1 mb-4 text-pretty text-muted">{result.name}. Podrás cambiar lo que quieras después de guardarla.</p>
        <Button variant="secondary" className="mb-4" onClick={() => setResult(null)}>
          Cambiar las opciones
        </Button>
        <div className="space-y-4">
          {result.days.map((day) => (
            <DayPreview key={day.id} day={day} />
          ))}
        </div>
        <SaveBar
          label="Guardar rutina"
          busy={busy}
          onSave={async () => {
            setBusy(true)
            navigate(`/rutina/${await createRoutine(owner, result)}`, { replace: true })
          }}
        />
      </main>
    )

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to="/entrenar" />
      <h1 className="mt-1 mb-6 text-2xl font-bold tracking-tight">Crear mi rutina</h1>
      <div className="space-y-7">
        <Segmented
          label="¿Qué quieres conseguir?"
          value={goal}
          onChange={setGoal}
          options={[
            { value: 'fuerza', label: 'Más fuerza' },
            { value: 'hipertrofia', label: 'Más músculo' },
            { value: 'perdida_grasa', label: 'Perder grasa' },
          ]}
        />
        <Segmented
          label="Días por semana"
          value={days}
          onChange={setDays}
          options={['2', '3', '4', '5', '6'].map((d) => ({ value: d, label: d }))}
        />
        <Segmented
          label="Nivel"
          value={level}
          onChange={setLevel}
          options={[
            { value: 'principiante', label: 'Principiante' },
            { value: 'intermedio', label: 'Intermedio' },
            { value: 'avanzado', label: 'Avanzado' },
          ]}
        />
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Material que tienes</legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-2">
            {OPTIONAL_EQUIPMENT.map((id) => (
              <label key={id} className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl bg-surface px-3 text-sm font-medium">
                <input
                  type="checkbox"
                  className="size-5 shrink-0 accent-(--accent)"
                  checked={equipment.includes(id)}
                  onChange={(e) => setEquipment((all) => (e.target.checked ? [...all, id] : all.filter((x) => x !== id)))}
                />
                {EQUIPMENT[id]}
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-pretty text-muted">
            También habrá ejercicios sin material. Algunos piden un banco o una barra de dominadas.
          </p>
        </fieldset>
        <Button
          onClick={() => {
            setResult(generateRoutine({ goal, days: Number(days), level, equipment }))
            window.scrollTo(0, 0)
          }}
        >
          Crear rutina
        </Button>
      </div>
    </main>
  )
}
