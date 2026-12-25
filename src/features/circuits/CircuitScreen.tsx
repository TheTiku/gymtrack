import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { updateRecord } from '@/db/local'
import { getExercise, type Exercise } from '@/features/exercises/catalog'
import { ExerciseFigures, ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { ExerciseSheet } from '@/features/exercises/ExerciseSheet'
import type { Workout } from '@/features/workout/model'
import { vibrate } from '@/lib/notify'
import { beep, speak, stopSpeaking, unlockSound } from '@/lib/sound'
import { clock } from '@/lib/time'
import { useWakeLock } from '@/lib/wakeLock'
import { Button } from '@/ui/Button'
import { BackButton } from '@/ui/Page'
import { Sheet } from '@/ui/Sheet'
import { advance, CIRCUITS, minutesOf, SIDES, stepsOf, type Circuit, type Position } from './circuits'

export default function CircuitScreen() {
  const { id } = useParams()
  const circuit = CIRCUITS.find((c) => c.id === id)
  const [started, setStarted] = useState(false)
  if (!circuit) return <Navigate to="/entrenar" replace />
  if (started) return <Player circuit={circuit} />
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

const MUTE_KEY = 'gymtrack-mute'

function Player({ circuit }: { circuit: Circuit }) {
  const { owner } = useAccount()
  const navigate = useNavigate()
  const steps = useMemo(() => stepsOf(circuit), [circuit])
  const [startedAt] = useState(Date.now)
  const [position, setPosition] = useState<Position>(() => ({ index: 0, endsAt: Date.now() + steps[0]!.seconds * 1000 }))
  /** Lo que quedaba al pausar. */
  const [paused, setPaused] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now)
  const [muted, setMuted] = useState(() => localStorage.getItem(MUTE_KEY) === '1')
  const [leaving, setLeaving] = useState(false)
  const saving = useRef(false)
  useWakeLock()

  const step = steps[position.index]
  const seconds = Math.max(0, Math.ceil((paused ?? position.endsAt - now) / 1000))
  const exercise = getExercise((step ?? steps.at(-1)!).exerciseId)

  useEffect(() => {
    if (paused !== null || !step) return
    const timer = setInterval(() => {
      setNow(Date.now())
      setPosition((p) => (Date.now() >= p.endsAt ? advance(p, steps, Date.now()) : p))
    }, 100)
    return () => clearInterval(timer)
  }, [paused, step, steps])

  // Al cambiar de paso se dice qué toca; así no hace falta mirar el móvil.
  useEffect(() => {
    if (!step) return
    if (step.kind === 'trabajo') vibrate(200)
    if (muted) return
    if (step.kind === 'trabajo') beep(true)
    else speak(`${step.kind === 'preparacion' ? 'Prepárate. Primero' : 'Descansa. Ahora viene'}: ${exercise.name}`)
  }, [position.index])
  useEffect(() => {
    if (!muted && paused === null && step && seconds > 0 && seconds <= 3) beep()
  }, [seconds])
  useEffect(() => () => void stopSpeaking(), [])

  const save = async () => {
    if (saving.current) return
    saving.current = true
    const id = crypto.randomUUID()
    await updateRecord<Workout>('workouts', owner, id, () => ({
      name: circuit.name,
      startedAt,
      endedAt: Date.now(),
      exercises: [],
      circuitId: circuit.id,
    }))
    navigate(`/historial/${id}`, { replace: true, state: { justFinished: true } })
  }
  useEffect(() => {
    if (step) return
    vibrate([200, 100, 200])
    if (!muted) speak('Circuito terminado. Buen trabajo.')
    void save()
  }, [step === undefined])

  const jump = (index: number) => {
    const next = steps[index]
    if (!next) return
    setNow(Date.now())
    setPosition({ index, endsAt: Date.now() + next.seconds * 1000 })
    if (paused !== null) setPaused(next.seconds * 1000)
  }
  const pause = () => {
    stopSpeaking()
    setPaused(Math.max(0, position.endsAt - Date.now()))
  }
  const resume = () => {
    unlockSound()
    setNow(Date.now())
    setPosition((p) => ({ ...p, endsAt: Date.now() + (paused ?? 0) }))
    setPaused(null)
  }

  if (!step) return null
  const working = step.kind === 'trabajo'
  const round = 'grid size-16 place-items-center rounded-full bg-raised transition active:scale-95 disabled:opacity-40'
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Salir del circuito"
          onClick={() => {
            pause()
            setLeaving(true)
          }}
          className="-ml-3 grid size-12 place-items-center rounded-full"
        >
          <X size={26} aria-hidden />
        </button>
        <p className="text-muted">
          Ejercicio {step.number} de {steps.length / 2}
        </p>
        <button
          type="button"
          aria-label="Voz y sonidos"
          aria-pressed={!muted}
          onClick={() => {
            stopSpeaking()
            unlockSound()
            localStorage.setItem(MUTE_KEY, muted ? '0' : '1')
            setMuted(!muted)
          }}
          className="-mr-3 grid size-12 place-items-center rounded-full"
        >
          {muted ? <VolumeX size={26} aria-hidden /> : <Volume2 size={26} aria-hidden />}
        </button>
      </header>

      <div className="my-auto py-4 text-center">
        <p className="text-lg font-semibold text-accent-ink">{working ? 'Hazlo ahora' : step.kind === 'descanso' ? 'Descansa' : 'Prepárate'}</p>
        <p role="timer" className="font-mono text-8xl leading-tight font-bold">
          {clock(seconds)}
        </p>
        <div className="mx-auto mb-5 h-2 overflow-hidden rounded-full bg-raised" aria-hidden>
          <div
            className={`h-full rounded-full ${working ? 'bg-accent-ink' : 'bg-control'}`}
            style={{ width: `${Math.min(100, ((paused ?? position.endsAt - now) / (step.seconds * 1000)) * 100)}%` }}
          />
        </div>
        <ExerciseFigures id={exercise.id} name={exercise.name} />
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-balance" aria-live="polite">
          {!working && <span className="block text-base font-medium text-muted">Ahora viene</span>}
          {exercise.name}
        </h1>
        {SIDES.has(exercise.id) && <p className="mt-1 text-muted">Cambia de lado a la mitad</p>}
      </div>

      <div className="flex items-center justify-center gap-6">
        {/* Atrás y adelante van de ejercicio en ejercicio: los pasos impares son los de trabajo. */}
        <button type="button" aria-label="Ejercicio anterior" disabled={position.index < 2} onClick={() => jump(position.index - (working ? 2 : 1))} className={round}>
          <ChevronLeft size={28} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={paused === null ? 'Pausar' : 'Seguir'}
          onClick={paused === null ? pause : resume}
          className="grid size-20 place-items-center rounded-full bg-accent text-on-accent transition active:scale-95"
        >
          {paused === null ? <Pause size={34} fill="currentColor" aria-hidden /> : <Play size={34} fill="currentColor" aria-hidden />}
        </button>
        <button
          type="button"
          aria-label="Saltar"
          disabled={position.index >= steps.length - 1}
          onClick={() => jump(position.index + 1)}
          className={round}
        >
          <ChevronRight size={28} aria-hidden />
        </button>
      </div>

      <Sheet open={leaving} title="¿Lo dejas aquí?" onClose={() => setLeaving(false)}>
        <div className="space-y-3">
          <Button
            onClick={() => {
              setLeaving(false)
              resume()
            }}
          >
            Seguir con el circuito
          </Button>
          {step.number > 1 && (
            <Button variant="secondary" onClick={() => void save()}>
              Terminar y guardar lo hecho
            </Button>
          )}
          <Button variant="ghost" className="text-danger!" onClick={() => navigate('/entrenar?ver=circuitos', { replace: true })}>
            Salir sin guardar
          </Button>
        </div>
      </Sheet>
    </main>
  )
}
