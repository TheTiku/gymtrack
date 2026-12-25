import { useMemo, useState } from 'react'
import { ChevronRight, Play } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { updateRecord } from '@/db/local'
import { getExercise, type Exercise } from '@/features/exercises/catalog'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { ExerciseSheet } from '@/features/exercises/ExerciseSheet'
import type { Workout } from '@/features/workout/model'
import { unlockSound } from '@/lib/sound'
import { Button } from '@/ui/Button'
import { circuitEnd } from '@/features/workout/activeTime'
import { useGoBack } from '@/ui/navigation'
import { BackButton } from '@/ui/Page'
import { CIRCUITS, minutesOf, SIDES, stepsOf, type Circuit } from './circuits'
import { Player } from './Player'

export default function CircuitScreen() {
  const { id } = useParams()
  const circuit = CIRCUITS.find((c) => c.id === id)
  const [started, setStarted] = useState(false)
  if (!circuit) return <Navigate to="/entrenar" replace />
  if (started) return <CircuitPlayer circuit={circuit} />
  return (
    <Intro
      circuit={circuit}
      onStart={() => {
        unlockSound()
        window.scrollTo(0, 0)
        setStarted(true)
      }}
    />
  )
}

function Intro({ circuit, onStart }: { circuit: Circuit; onStart: () => void }) {
  const [shown, setShown] = useState<Exercise | null>(null)
  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to="/entrenar?ver=circuitos" />
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-balance">{circuit.name}</h1>
      <p className="mt-1 text-pretty text-muted">
        {minutesOf(circuit)} minutos. Haces cada ejercicio {circuit.work} segundos y descansas {circuit.rest}
        {circuit.rounds > 1 && `. Se repite ${circuit.rounds} veces`}. La app te avisa de cada cambio.
      </p>
      <Button className="mt-5 min-h-16! text-xl" onClick={onStart}>
        <Play size={22} fill="currentColor" aria-hidden />
        Empezar
      </Button>
      <ul className="mt-5 divide-y divide-line rounded-2xl bg-surface px-4">
        {circuit.exercises.map((id) => (
          <li key={id}>
            <button type="button" onClick={() => setShown(getExercise(id))} className="flex min-h-16 w-full items-center gap-3 py-2 text-left">
              <ExerciseThumb id={id} className="size-12" />
              <span className="min-w-0 flex-1 leading-snug font-medium break-words hyphens-auto">{getExercise(id).name}</span>
              <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <ExerciseSheet exercise={shown} onClose={() => setShown(null)} />
    </main>
  )
}

function CircuitPlayer({ circuit }: { circuit: Circuit }) {
  const { owner } = useAccount()
  const navigate = useNavigate()
  const goBack = useGoBack('/entrenar?ver=circuitos')
  const steps = useMemo(() => stepsOf(circuit), [circuit])
  const save = async (startedAt: number) => {
    const id = crypto.randomUUID()
    await updateRecord<Workout>('workouts', owner, id, () => ({
      name: circuit.name,
      startedAt,
      endedAt: circuitEnd(startedAt, steps.reduce((sum, s) => sum + s.seconds, 0), Date.now()),
      exercises: [],
      circuitId: circuit.id,
    }))
    navigate(`/historial/${id}`, { replace: true, state: { justFinished: true } })
  }
  return (
    <Player
      steps={steps}
      noun="Ejercicio"
      what="el circuito"
      workLabel="Hazlo ahora"
      restLabel="Descansa"
      nameOf={(step) => getExercise(step.exerciseId).name}
      noteOf={(step) => (SIDES.has(step.exerciseId) ? 'Cambia de lado a la mitad' : undefined)}
      onDone={(startedAt) => void save(startedAt)}
      canSave
      onLeave={goBack}
    />
  )
}
