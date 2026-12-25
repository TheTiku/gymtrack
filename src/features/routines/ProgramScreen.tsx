import { useState } from 'react'
import { Check, Play } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { useWorkouts } from '@/features/workout/model'
import { Button } from '@/ui/Button'
import { BackButton } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'
import { Sheet } from '@/ui/Sheet'
import { setProgram, useRoutines } from './model'
import { programStatus, WEEKS } from './program'

export default function ProgramScreen() {
  const { owner } = useAccount()
  const { id } = useParams()
  const navigate = useNavigate()
  const routines = useRoutines(owner)
  const workouts = useWorkouts(owner)
  const [chosen, setChosen] = useState<string | null>(null)
  const [leaving, setLeaving] = useState(false)
  if (!routines || !workouts) return null
  const routine = routines.find((r) => r.id === id)
  if (!routine) return <Navigate to="/entrenar" replace />

  const status = routine.program && programStatus(routine.program, routine.id, workouts)
  const active = status && !status.finished
  const other = routines.find((r) => r.id !== id && r.program && !programStatus(r.program, r.id, workouts).finished)
  const days = routine.days.filter((d) => d.exercises.length > 0).length
  const perWeek = chosen ?? String(routine.program?.perWeek ?? Math.min(6, Math.max(2, days)))

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to={`/rutina/${routine.id}`} />
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-balance">Programa de 8 semanas</h1>
      {active ? (
        <>
          <p className="mt-1 text-pretty text-muted">
            Con tu rutina «{routine.name}». Llevas {status.done} de {status.perWeek} entrenos de esta semana.
          </p>
          <Button className="mt-5 min-h-14! text-lg" onClick={() => navigate('/')}>
            Ir al próximo entreno
          </Button>
        </>
      ) : (
        <>
          <p className="mt-1 mb-5 text-pretty text-muted">
            {status
              ? 'Has completado las 8 semanas. Buen trabajo. Puedes hacer otras 8, que empiezan con calma y con los pesos que ya mueves.'
              : `Sigues tu rutina «${routine.name}» y la app cambia por ti las series y el peso de cada semana.`}
          </p>
          <Segmented
            label="¿Cuántos días entrenas a la semana?"
            value={perWeek}
            onChange={setChosen}
            options={['2', '3', '4', '5', '6'].map((d) => ({ value: d, label: d }))}
          />
          {other && <p className="mt-4 text-pretty">Ahora sigues el de «{other.name}». Si empiezas este, dejarás el otro.</p>}
          <Button
            className="mt-5 min-h-16! text-xl"
            disabled={days === 0}
            onClick={() => {
              void setProgram(owner, routines, routine.id, { startedAt: Date.now(), perWeek: Number(perWeek) })
              window.scrollTo(0, 0)
            }}
          >
            <Play size={22} fill="currentColor" aria-hidden />
            {status ? 'Hacer otras 8 semanas' : 'Empezar el programa'}
          </Button>
        </>
      )}

      <ol className="mt-6 divide-y divide-line rounded-2xl bg-surface px-4">
        {WEEKS.map((week, i) => {
          const done = status !== undefined && (status.finished || i + 1 < status.week)
          const current = active && i + 1 === status.week
          return (
            <li key={week.name} aria-current={current ? 'step' : undefined} className="flex gap-4 py-3.5">
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-full font-bold ${current ? 'bg-accent text-on-accent' : 'bg-raised'}`}
              >
                {done ? <Check size={20} className="text-accent-ink" aria-label={`Semana ${i + 1}, hecha`} /> : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                {current && <span className="block text-sm font-semibold text-accent-ink">Vas por aquí</span>}
                <span className="block text-lg leading-snug font-semibold">{week.name}</span>
                <span className="block text-pretty text-muted">{week.text}</span>
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-4 text-pretty text-muted">
        Avanza con los entrenos que haces. Si faltas unos días, te espera. Tu rutina no cambia y puedes dejarlo cuando quieras.
      </p>
      {status && (
        <Button variant="ghost" className="mt-3" onClick={() => setLeaving(true)}>
          Dejar el programa
        </Button>
      )}

      <Sheet open={leaving} title="¿Dejar el programa?" onClose={() => setLeaving(false)}>
        <p className="mb-5 text-pretty text-muted">Tu rutina vuelve a ser la de siempre y tus entrenos se conservan. Si lo empiezas otra vez, será desde la primera semana.</p>
        <div className="space-y-3">
          <Button
            variant="danger"
            onClick={() => {
              void setProgram(owner, routines, routine.id)
              setLeaving(false)
            }}
          >
            Sí, dejarlo
          </Button>
          <Button variant="secondary" onClick={() => setLeaving(false)}>
            Seguir con él
          </Button>
        </div>
      </Sheet>
    </main>
  )
}
