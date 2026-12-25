import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { minutesIn } from '@/features/circuits/circuits'
import { Player } from '@/features/circuits/Player'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { unlockSound } from '@/lib/sound'
import { Button } from '@/ui/Button'
import { useGoBack } from '@/ui/navigation'
import { BackButton } from '@/ui/Page'
import { STRETCH_ROUTINES, STRETCHES, stretchSteps, type StretchRoutine } from './stretches'

export default function StretchScreen() {
  const { id } = useParams()
  const routine = STRETCH_ROUTINES.find((r) => r.id === id)
  const [stage, setStage] = useState<'inicio' | 'marcha' | 'fin'>('inicio')
  const navigate = useNavigate()
  const goBack = useGoBack('/entrenar?ver=circuitos')
  const steps = useMemo(() => (routine ? stretchSteps(routine) : []), [routine])
  if (!routine) return <Navigate to="/entrenar?ver=circuitos" replace />
  if (stage === 'marcha')
    return (
      <Player
        steps={steps}
        noun="Estiramiento"
        what="los estiramientos"
        workLabel="Aguanta"
        restLabel="Suelta"
        nameOf={(step) => STRETCHES[step.exerciseId]!.name}
        noteOf={(step) => STRETCHES[step.exerciseId]!.how}
        sayOf={(step) => (step.side === 2 ? undefined : STRETCHES[step.exerciseId]!.how)}
        onDone={() => setStage('fin')}
        onLeave={goBack}
      />
    )
  if (stage === 'fin')
    return (
      <main className="enter mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-5 py-12 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-balance">Ya has estirado</h1>
        <p className="mt-2 mb-8 text-pretty text-muted">Bebe agua y descansa. Hasta el próximo entreno.</p>
        <Button className="min-h-14! text-lg" onClick={() => navigate('/', { replace: true })}>
          Ir a Inicio
        </Button>
      </main>
    )
  return (
    <Intro
      routine={routine}
      minutes={minutesIn(steps)}
      onStart={() => {
        unlockSound()
        window.scrollTo(0, 0)
        setStage('marcha')
      }}
    />
  )
}

const Intro = ({ routine, minutes, onStart }: { routine: StretchRoutine; minutes: number; onStart: () => void }) => (
  <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
    <BackButton to="/entrenar?ver=circuitos" />
    <h1 className="mt-1 text-2xl font-bold tracking-tight text-balance">{routine.name}</h1>
    <p className="mt-1 text-pretty text-muted">
      {minutes} minutos. La app te dice qué hacer y cuándo cambiar. Respira despacio y no fuerces: debe tirar un poco, pero no doler.
    </p>
    <Button className="mt-5 min-h-16! text-xl" onClick={onStart}>
      <Play size={22} fill="currentColor" aria-hidden />
      Empezar
    </Button>
    <ul className="mt-5 divide-y divide-line rounded-2xl bg-surface px-4">
      {routine.stretches.map((id) => (
        <li key={id} className="flex items-center gap-3 py-3">
          <ExerciseThumb id={id} phase={2} className="size-16" />
          <span className="min-w-0 flex-1 break-words hyphens-auto">
            <span className="block leading-snug font-medium">{STRETCHES[id]!.name}</span>
            <span className="block text-sm text-pretty text-muted">{STRETCHES[id]!.how}</span>
          </span>
        </li>
      ))}
    </ul>
  </main>
)
