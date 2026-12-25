import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import { ExerciseFigures } from '@/features/exercises/ExerciseImage'
import { vibrate } from '@/lib/notify'
import { beep, speak, stopSpeaking, unlockSound } from '@/lib/sound'
import { clock } from '@/lib/time'
import { useWakeLock } from '@/lib/wakeLock'
import { Button } from '@/ui/Button'
import { Sheet } from '@/ui/Sheet'
import { advance, type Position, type Step } from './circuits'

const MUTE_KEY = 'gymtrack-mute'

interface Props {
  /** Alternan colocarse o descansar (pares) y hacer el ejercicio (impares). */
  steps: Step[]
  /** Nombre de cada cosa: «Ejercicio 2 de 6», «Salir del circuito». */
  noun: string
  what: string
  workLabel: string
  restLabel: string
  nameOf: (step: Step) => string
  /** Frase bajo el nombre. */
  noteOf: (step: Step) => string | undefined
  /** Lo que se dice al empezar cada ejercicio, además del pitido. */
  sayOf?: (step: Step) => string | undefined
  onDone: (startedAt: number) => void
  /** Si se puede guardar lo hecho al salir antes de tiempo. */
  canSave?: boolean
  onLeave: () => void
}

/** Va paso a paso con cuenta atrás, dibujo, sonidos y voz. */
export function Player({ steps, noun, what, workLabel, restLabel, nameOf, noteOf, sayOf, onDone, canSave = false, onLeave }: Props) {
  const [startedAt] = useState(Date.now)
  const [position, setPosition] = useState<Position>(() => ({ index: 0, endsAt: Date.now() + steps[0]!.seconds * 1000 }))
  /** Lo que quedaba al pausar. */
  const [paused, setPaused] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now)
  const [muted, setMuted] = useState(() => localStorage.getItem(MUTE_KEY) === '1')
  const [leaving, setLeaving] = useState(false)
  const done = useRef(false)
  useWakeLock()

  const step = steps[position.index]
  const seconds = Math.max(0, Math.ceil((paused ?? position.endsAt - now) / 1000))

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
    if (step.kind === 'trabajo') {
      beep(true)
      const text = sayOf?.(step)
      if (text) speak(text)
    } else if (step.side === 2) speak('Ahora, el otro lado')
    else speak(`${step.kind === 'preparacion' ? 'Prepárate. Primero' : `${restLabel}. Ahora viene`}: ${nameOf(step)}`)
  }, [position.index])
  useEffect(() => {
    if (!muted && paused === null && step && seconds > 0 && seconds <= 3) beep()
  }, [seconds])
  useEffect(() => () => void stopSpeaking(), [])

  const finish = () => {
    if (done.current) return
    done.current = true
    onDone(startedAt)
  }
  useEffect(() => {
    if (step) return
    vibrate([200, 100, 200])
    if (!muted) speak('Terminado. Buen trabajo.')
    finish()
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
          aria-label="Salir"
          onClick={() => {
            pause()
            setLeaving(true)
          }}
          className="-ml-3 grid size-12 place-items-center rounded-full"
        >
          <X size={26} aria-hidden />
        </button>
        <p className="text-muted">
          {noun} {step.number} de {steps.at(-1)!.number}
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
        <p className="text-lg font-semibold text-accent-ink">{working ? workLabel : step.side === 2 ? 'Cambia de lado' : step.kind === 'descanso' ? restLabel : 'Prepárate'}</p>
        <p role="timer" className="font-mono text-8xl leading-tight font-bold [@media(max-height:700px)]:text-6xl">
          {clock(seconds)}
        </p>
        <div className="mx-auto mb-5 h-2 [@media(max-height:700px)]:mb-3 overflow-hidden rounded-full bg-raised" aria-hidden>
          <div
            className={`h-full rounded-full ${working ? 'bg-accent-ink' : 'bg-control'}`}
            style={{ width: `${Math.min(100, ((paused ?? position.endsAt - now) / (step.seconds * 1000)) * 100)}%` }}
          />
        </div>
        <ExerciseFigures id={step.exerciseId} name={nameOf(step)} shrink />
        <h1 className="mt-4 [@media(max-height:700px)]:mt-2 text-2xl font-bold tracking-tight text-balance" aria-live="polite">
          {!working && step.side !== 2 && <span className="block text-base font-medium text-muted">Ahora viene</span>}
          {nameOf(step)}
        </h1>
        {step.side && <p className="mt-1 font-semibold">{step.side === 1 ? 'Primero un lado' : 'Ahora el otro lado'}</p>}
        {noteOf(step) && <p className="mt-1 text-pretty text-muted">{noteOf(step)}</p>}
      </div>

      <div className="sticky bottom-0 -mb-3 flex items-center justify-center gap-6 bg-bg py-3">
        {/* Atrás y adelante van de ejercicio en ejercicio: los pasos impares son los de trabajo. */}
        <button type="button" aria-label="Anterior" disabled={position.index < 2} onClick={() => jump(position.index - (working ? 2 : 1))} className={round}>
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
            Seguir con {what}
          </Button>
          {canSave && step.number > 1 && (
            <Button variant="secondary" onClick={finish}>
              Terminar y guardar lo hecho
            </Button>
          )}
          <Button variant="ghost" className="text-danger!" onClick={onLeave}>
            {canSave ? 'Salir sin guardar' : 'Salir'}
          </Button>
        </div>
      </Sheet>
    </main>
  )
}
