import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BicepsFlexed, ChevronLeft, ChevronRight, Dumbbell, Flame, type LucideIcon } from 'lucide-react'
import { useAccount } from '@/app/account'
import { saveProfile, type Goal } from '@/features/profile/profile'
import type { Routine } from '@/features/routines/model'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { finishOnboarding } from './newUser'

const GOALS: { value: Goal; label: string; icon: LucideIcon }[] = [
  { value: 'hipertrofia', label: 'Ganar músculo', icon: BicepsFlexed },
  { value: 'perdida_grasa', label: 'Perder grasa', icon: Flame },
  { value: 'fuerza', label: 'Ganar fuerza', icon: Dumbbell },
]
const DAYS = [2, 3, 4, 5]
const STEPS = 3

/** Primera vez en la app: tres preguntas, una por pantalla, y sale con su rutina hecha. */
export default function Onboarding({ onDone }: { onDone: () => void }) {
  const { owner } = useAccount()
  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [goal, setGoal] = useState<Goal>('hipertrofia')
  const [routine, setRoutine] = useState<Routine | null>(null)
  const busy = useRef(false)

  async function finish(days: number) {
    if (busy.current) return
    busy.current = true
    try {
      setRoutine(await finishOnboarding(owner, { name: name.trim(), goal, days }))
    } finally {
      busy.current = false
    }
  }

  async function skip() {
    if (busy.current) return
    busy.current = true
    // Guardar el perfil, aunque sea vacío, hace que no se vuelva a preguntar.
    await saveProfile(owner, { name: name.trim() })
    onDone()
  }

  if (routine)
    return (
      <Screen key="listo" title={name.trim() ? `Todo listo, ${name.trim()}` : 'Todo listo'}>
        <p className="text-lg text-pretty text-muted">
          Ya tienes tu rutina. Haz un entreno cada día que vayas al gimnasio; la app te dirá cuál toca.
        </p>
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
        <Button className="mt-6 min-h-16! text-xl" onClick={onDone}>
          Ir a Inicio
        </Button>
        <p className="mt-4 text-center text-pretty text-muted">Puedes cambiarla cuando quieras en Entrenar.</p>
      </Screen>
    )

  const header = (
    <div className="mb-6 flex min-h-12 items-center justify-between">
      {step > 1 ? (
        <button
          type="button"
          aria-label="Volver"
          onClick={() => setStep(step - 1)}
          className="-ml-3 grid size-12 place-items-center rounded-full"
        >
          <ChevronLeft size={26} aria-hidden />
        </button>
      ) : (
        <span />
      )}
      <p className="text-muted">
        Pregunta {step} de {STEPS}
      </p>
    </div>
  )
  const skipButton = (
    <Button variant="ghost" className="mt-4 text-muted!" onClick={() => void skip()}>
      Ahora no
    </Button>
  )

  if (step === 1)
    return (
      <Screen key="nombre" header={header} title="¿Cómo te llamas?">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setStep(2)
          }}
        >
          <Field label="Tu nombre" autoComplete="given-name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
          <Button type="submit" className="mt-6 min-h-16! text-xl">
            Seguir
          </Button>
        </form>
        {skipButton}
      </Screen>
    )
  if (step === 2)
    return (
      <Screen key="objetivo" header={header} title="¿Qué quieres conseguir?">
        <div className="space-y-3">
          {GOALS.map(({ value, label, icon: Icon }) => (
            <Option
              key={value}
              onClick={() => {
                setGoal(value)
                setStep(3)
              }}
            >
              <Icon size={28} className="shrink-0 text-accent-ink" aria-hidden />
              <span className="flex-1 text-lg font-semibold">{label}</span>
            </Option>
          ))}
        </div>
        {skipButton}
      </Screen>
    )
  return (
    <Screen key="dias" header={header} title="¿Cuántos días a la semana puedes entrenar?">
      <div className="space-y-3">
        {DAYS.map((days) => (
          <Option key={days} onClick={() => void finish(days)}>
            <span className="flex-1">
              <span className="block text-lg font-semibold">{days} días</span>
              {days === 3 && <span className="block text-muted">Lo mejor para empezar</span>}
            </span>
          </Option>
        ))}
      </div>
      {skipButton}
    </Screen>
  )
}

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

const Option = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex min-h-20 w-full items-center gap-4 rounded-2xl bg-surface px-5 py-3 text-left transition active:scale-[0.98]"
  >
    {children}
    <ChevronRight size={22} className="shrink-0 text-muted" aria-hidden />
  </button>
)
