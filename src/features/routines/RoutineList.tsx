import { useState } from 'react'
import { ChevronRight, Pencil, Plus, Sparkles, WandSparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { useWorkouts } from '@/features/workout/model'
import { useDraft } from '@/features/workout/session'
import { StartButton } from '@/features/workout/StartButton'
import { Button } from '@/ui/Button'
import { Sheet } from '@/ui/Sheet'
import { createRoutine, newDay, nextRoutineDay, useRoutines } from './model'
import { NextWorkout } from './NextWorkout'
import { ProgramLink } from './ProgramLink'
import { TEMPLATES } from './templates'

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function RoutineList() {
  const { owner } = useAccount()
  const routines = useRoutines(owner)
  const workouts = useWorkouts(owner)
  const draft = useDraft()
  const [adding, setAdding] = useState(false)
  if (!routines || !workouts) return null
  const next = nextRoutineDay(routines, workouts)

  if (routines.length === 0)
    return (
      <>
        <p className="mb-5 text-lg text-pretty text-muted">Una rutina te dice qué ejercicios hacer cada día. ¿Cómo quieres la tuya?</p>
        <NewRoutine />
        <div className="mt-8 space-y-3">
          <TodayLink />
          <StartButton secondary />
        </div>
      </>
    )

  return (
    <div className="space-y-3">
      <NextWorkout quiet />
      <TodayLink />
      {next && <ProgramLink routine={next.routine} workouts={workouts} />}
      <h2 className="pt-4 text-lg font-semibold">{routines.length === 1 ? 'Tu rutina' : 'Tus rutinas'}</h2>
      {routines.map((r) => (
        <Link key={r.id} to={`/rutina/${r.id}`} className="flex min-h-20 items-center gap-3 rounded-2xl bg-surface px-5 py-3">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-lg font-semibold">{r.name}</span>
            <span className="block truncate text-muted">
              {plural(r.days.length, 'día', 'días')}: {r.days.map((d) => d.name).join(', ')}
            </span>
          </span>
          <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
        </Link>
      ))}
      <Button variant="secondary" className="min-h-14!" onClick={() => setAdding(true)}>
        <Plus size={20} aria-hidden />
        Añadir otra rutina
      </Button>
      {/* Con un entreno a medias, el botón de continuar ya está arriba. */}
      {!draft && <StartButton secondary />}

      <Sheet open={adding} title="Añadir otra rutina" onClose={() => setAdding(false)}>
        <NewRoutine />
      </Sheet>
    </div>
  )
}

/** Para cuando hay poco tiempo o no apetece lo que toca. */
const TodayLink = () => (
  <Link to="/hoy" className="flex min-h-20 items-center gap-4 rounded-2xl bg-surface px-5 py-3">
    <WandSparkles size={26} className="shrink-0 text-accent-ink" aria-hidden />
    <span className="min-w-0 flex-1">
      <span className="block text-lg font-semibold">Un entreno para hoy</span>
      <span className="block text-pretty text-muted">Según tu tiempo y los músculos descansados</span>
    </span>
    <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
  </Link>
)

/** Las tres formas de tener una rutina: pedirla, hacerla o elegir una preparada. */
function NewRoutine() {
  const { owner } = useAccount()
  const navigate = useNavigate()

  async function createBlank() {
    const id = await createRoutine(owner, { name: 'Mi rutina', createdAt: Date.now(), days: [newDay('Día 1')] })
    navigate(`/rutina/${id}/editar`)
  }

  return (
    <>
      <div className="space-y-3">
        <Button className="min-h-14!" onClick={() => navigate('/generar')}>
          <Sparkles size={20} aria-hidden />
          Que me la haga la app
        </Button>
        <Button variant="secondary" className="min-h-14!" onClick={() => void createBlank()}>
          <Pencil size={20} aria-hidden />
          Hacerla yo
        </Button>
      </div>
      <h2 className="mt-7 mb-1 text-lg font-semibold">O elige una preparada</h2>
      <ul className="divide-y divide-line">
        {TEMPLATES.map((t) => (
          <li key={t.id}>
            <Link to={`/plantilla/${t.id}`} className="flex items-center gap-3 py-3.5">
              <span className="flex-1">
                <span className="block text-lg font-semibold">{t.name}</span>
                <span className="block text-pretty text-muted">{t.summary}</span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
