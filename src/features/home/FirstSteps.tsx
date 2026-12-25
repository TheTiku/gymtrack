import { Check, ChevronRight, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { useBodyEntries } from '@/features/body/model'
import { saveProfile } from '@/features/profile/profile'
import type { Workout } from '@/features/workout/model'

/** Con estos entrenos ya se conoce la app. */
const KNOWS_THE_APP = 5

/** Qué probar los primeros días. Desaparece al completarlo, al cerrarlo o con unos cuantos entrenos. */
export function FirstSteps({ workouts }: { workouts: Workout[] }) {
  const { owner, profile } = useAccount()
  const entries = useBodyEntries(owner)
  if (!entries || profile.firstStepsHidden || workouts.length >= KNOWS_THE_APP) return null

  const steps = [
    { to: '/entrenar', label: 'Haz tu primer entreno', done: workouts.length > 0 },
    { to: '/progreso?ver=cuerpo', label: 'Apunta cuánto pesas', done: entries.some((e) => e.values.peso) },
    { to: '/dietas', label: 'Mira cuánto deberías comer', done: profile.dietBody !== undefined },
  ]
  if (steps.every((s) => s.done)) return null

  return (
    <section className="rounded-3xl bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Primeros pasos</h2>
        <button
          type="button"
          aria-label="Quitar los primeros pasos"
          onClick={() => void saveProfile(owner, { firstStepsHidden: true })}
          className="-my-2 -mr-3 grid size-11 place-items-center rounded-full text-muted"
        >
          <X size={20} aria-hidden />
        </button>
      </div>
      <ul className="mt-1 divide-y divide-line">
        {steps.map(({ to, label, done }) => (
          <li key={to}>
            {done ? (
              <p className="flex min-h-13 items-center gap-3 text-muted">
                <Check size={22} strokeWidth={3} className="shrink-0 text-accent-ink" aria-hidden />
                <span className="flex-1 line-through">{label}</span>
                <span className="sr-only">Hecho</span>
              </p>
            ) : (
              <Link to={to} className="flex min-h-13 items-center gap-3 font-medium">
                <span className="mx-0.5 size-4.5 shrink-0 rounded-full border-2 border-control" aria-hidden />
                <span className="flex-1">{label}</span>
                <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
