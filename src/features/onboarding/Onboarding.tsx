import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BicepsFlexed, ChevronLeft, ChevronRight, Dumbbell, Flame, House, PersonStanding, Sprout, TrendingUp, Trophy, Warehouse, type LucideIcon } from 'lucide-react'
import type { Goal } from '@/features/profile/profile'
import type { Level } from '@/features/routines/generator'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { currentStep, type Answers, type OnboardingState, type Place } from './answers'
import { routineFor } from './newUser'

type Choice<T> = { value: T; label: string; text?: string; icon?: LucideIcon }

const GOALS: Choice<Goal>[] = [
  { value: 'hipertrofia', label: 'Ganar músculo', icon: BicepsFlexed },
  { value: 'perdida_grasa', label: 'Perder grasa', icon: Flame },
  { value: 'fuerza', label: 'Ganar fuerza', icon: Dumbbell },
]
const LEVELS: Choice<Level>[] = [
  { value: 'principiante', label: 'Estoy empezando', text: 'Ejercicios fáciles de aprender', icon: Sprout },
  { value: 'intermedio', label: 'Ya entreno', text: 'Conozco los ejercicios básicos', icon: TrendingUp },
  { value: 'avanzado', label: 'Tengo mucha experiencia', text: 'Más ejercicios y todos los detalles', icon: Trophy },
]
const PLACES: Choice<Place>[] = [
  { value: 'gimnasio', label: 'En un gimnasio', text: 'Máquinas, barras y mancuernas', icon: Warehouse },
  { value: 'casa', label: 'En casa con mancuernas', icon: House },
  { value: 'nada', label: 'Sin material', text: 'Solo con mi cuerpo y algún apoyo', icon: PersonStanding },
]
const DAYS: Choice<number>[] = [2, 3, 4, 5].map((days) => ({ value: days, label: `${days} días`, text: days === 3 ? 'Lo mejor para empezar' : undefined }))
const STEPS = 5
const NO_ANSWERS: Answers = { name: '', goal: 'hipertrofia', level: 'principiante', place: 'gimnasio', days: 3 }

interface Props {
  /** Texto del botón final: antes de tener cuenta, crearla; con ella, entrar. */
  finishLabel: string
  finishText: string
  onFinish: (answers: Answers) => void
  onSkip: () => void
  /** Volver desde la primera pregunta. */
  onBack?: () => void
}

/**
 * Entrada guiada: cinco preguntas, una por pantalla, y sale con su rutina hecha.
 * Cada pregunta es una entrada del historial, para que el botón atrás del móvil vuelva a la anterior.
 */
export default function Onboarding({ finishLabel, finishText, onFinish, onSkip, onBack }: Props) {
  const navigate = useNavigate()
  const { pathname, search, state } = useLocation()
  const saved = state as OnboardingState | null
  const step = saved?.step ?? 1
  // Lo contestado viaja con cada pantalla: al volver desde la de crear la cuenta sigue ahí.
  const [answers, setAnswers] = useState<Answers>(saved?.answers ?? NO_ANSWERS)
  const routine = useMemo(() => (step > STEPS ? routineFor(answers) : null), [step, answers])
  const goBack = () => navigate(-1)
  const name = answers.name.trim()

  const answer = (patch: Partial<Answers>) => {
    // Un segundo toque antes de que cambie la pantalla no contesta dos veces.
    if (currentStep() !== step) return
    const next = { ...answers, ...patch }
    setAnswers(next)
    navigate(pathname + search, { state: { step: step + 1, answers: next } satisfies OnboardingState })
  }

  if (routine)
    return (
      <Screen key="listo" header={<BackRow onBack={goBack} />} title={name ? `${name}, esta es tu rutina` : 'Esta es tu rutina'}>
        <p className="text-lg text-pretty text-muted">Haz un entreno cada día que vayas a entrenar. La app te dirá cuál toca y cómo se hace cada ejercicio.</p>
        <ol className="mt-6 space-y-3">
          {routine.days.map((day, i) => (
            <li key={day.id} className="flex min-h-16 items-center gap-4 rounded-2xl bg-surface px-5 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-raised font-bold" aria-hidden>
                {i + 1}
              </span>
              <span>
                <span className="block text-lg font-semibold">{day.name}</span>
                <span className="block text-muted">{day.exercises.length} ejercicios</span>
              </span>
            </li>
          ))}
        </ol>
        <Button className="mt-6 min-h-16! text-xl" onClick={() => onFinish({ ...answers, name })}>
          {finishLabel}
        </Button>
        <p className="mt-4 text-center text-pretty text-muted">{finishText}</p>
      </Screen>
    )

  const header = (
    <>
      <BackRow onBack={step > 1 ? goBack : onBack}>
        <p className="text-muted">
          Pregunta {step} de {STEPS}
        </p>
      </BackRow>
      <div className="mb-7 flex gap-1.5" aria-hidden>
        {Array.from({ length: STEPS }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-accent' : 'bg-raised'}`} />
        ))}
      </div>
    </>
  )
  const skip = (
    <Button variant="ghost" className="mt-4 text-muted!" onClick={onSkip}>
      Saltar las preguntas
    </Button>
  )

  if (step === 1)
    return (
      <Screen key="nombre" header={header} title="¿Cómo te llamas?">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            answer({})
          }}
        >
          <Field
            label="Tu nombre"
            autoComplete="given-name"
            maxLength={40}
            value={answers.name}
            onChange={(e) => setAnswers({ ...answers, name: e.target.value })}
          />
          <Button type="submit" className="mt-6 min-h-16! text-xl">
            Seguir
          </Button>
        </form>
        {skip}
      </Screen>
    )
  if (step === 2)
    return (
      <Screen key="objetivo" header={header} title="¿Qué quieres conseguir?">
        <Options choices={GOALS} onChoose={(goal) => answer({ goal })} />
        {skip}
      </Screen>
    )
  if (step === 3)
    return (
      <Screen key="nivel" header={header} title="¿Cuánta experiencia tienes?">
        <Options choices={LEVELS} onChoose={(level) => answer({ level })} />
        {skip}
      </Screen>
    )
  if (step === 4)
    return (
      <Screen key="lugar" header={header} title="¿Dónde vas a entrenar?">
        <Options choices={PLACES} onChoose={(place) => answer({ place })} />
        {skip}
      </Screen>
    )
  return (
    <Screen key="dias" header={header} title="¿Cuántos días a la semana puedes entrenar?">
      <Options choices={DAYS} onChoose={(days) => answer({ days })} />
      {skip}
    </Screen>
  )
}

const BackRow = ({ onBack, children }: { onBack?: () => void; children?: ReactNode }) => (
  <div className="mb-3 flex min-h-12 items-center justify-between">
    {onBack ? (
      <button type="button" aria-label="Volver" onClick={onBack} className="-ml-3 grid size-12 place-items-center rounded-full">
        <ChevronLeft size={26} aria-hidden />
      </button>
    ) : (
      <span />
    )}
    {children}
  </div>
)

function Screen({ header, title, children }: { header?: ReactNode; title: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  // Cada pregunta es una pantalla nueva: que el lector de pantalla la lea.
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [])
  return (
    <main className="enter mx-auto min-h-dvh w-full max-w-lg px-6 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      {header}
      <h1 ref={heading} tabIndex={-1} className="mb-6 text-3xl font-bold tracking-tight text-balance break-words outline-none">
        {title}
      </h1>
      {children}
    </main>
  )
}

function Options<T extends string | number>({ choices, onChoose }: { choices: Choice<T>[]; onChoose: (value: T) => void }) {
  return (
    <div className="space-y-3">
      {choices.map(({ value, label, text, icon: Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChoose(value)}
          className="flex min-h-20 w-full items-center gap-4 rounded-2xl bg-surface px-5 py-3 text-left transition active:scale-[0.98]"
        >
          {Icon && <Icon size={28} className="shrink-0 text-accent-ink" aria-hidden />}
          <span className="flex-1">
            <span className="block text-lg font-semibold">{label}</span>
            {text && <span className="block text-pretty text-muted">{text}</span>}
          </span>
          <ChevronRight size={22} className="shrink-0 text-muted" aria-hidden />
        </button>
      ))}
    </div>
  )
}
