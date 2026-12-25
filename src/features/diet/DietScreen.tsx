import { useState } from 'react'
import { ChevronRight, Sparkles, UtensilsCrossed } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { Button } from '@/ui/Button'
import { BackButton } from '@/ui/Page'
import { Sheet } from '@/ui/Sheet'
import { DaySection } from './DaySection'
import { MacroSummary, whole } from './MacroSummary'
import { describePreferences, PreferencesForm } from './PreferencesForm'
import { useDiet, useMealPlans } from './store'
import { DIET_TEMPLATES } from './templates'

export function DietScreen() {
  const { owner } = useAccount()
  const diet = useDiet()
  const plans = useMealPlans(owner)
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  if (!diet || !plans) return null
  const { targets, preferences } = diet

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to="/" />
      <h1 className="mt-1 mb-5 text-2xl font-bold tracking-tight">Dietas</h1>

      {targets && <DaySection target={targets} plans={plans} />}
      {targets ? (
        <Link to="/dietas/calculadora" className="block rounded-2xl bg-surface p-5">
          <h2 className="mb-2 font-semibold">Tu objetivo</h2>
          <MacroSummary values={targets} />
          <span className="mt-3 flex items-center justify-between border-t border-line pt-3 font-medium">
            Cambiar mis datos
            <ChevronRight size={20} className="text-muted" aria-hidden />
          </span>
        </Link>
      ) : (
        <section className="rounded-2xl bg-surface p-5">
          <UtensilsCrossed size={28} className="mb-3 text-accent-ink" aria-hidden />
          <h2 className="font-semibold">Empieza por tus calorías</h2>
          <p className="mt-1 mb-4 text-pretty text-muted">
            Con tus datos y tu objetivo calculamos cuánto comer al día. Después podrás crear planes a tu medida.
          </p>
          <Button onClick={() => navigate('/dietas/calculadora')}>Calcular calorías</Button>
        </section>
      )}

      <button
        type="button"
        onClick={() => setEditing(true)}
        className="mt-3 flex min-h-16 w-full items-center gap-3 rounded-2xl bg-surface px-5 py-3 text-left"
      >
        <span className="flex-1">
          <span className="block font-medium">Preferencias</span>
          <span className="block text-sm text-pretty text-muted">{describePreferences(preferences)}</span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
      </button>
      {targets && targets.kcal > 3200 && preferences.mealsPerDay === 3 && (
        <p className="mt-2 text-sm text-pretty text-muted">
          Con tantas calorías, tres comidas quedan muy grandes. Prueba con cuatro o cinco.
        </p>
      )}

      {targets && (
        <>
          <h2 className="mt-8 mb-3 text-lg font-semibold">Mis planes</h2>
          <div className="space-y-3">
            {plans.map((p) => (
              <Link key={p.id} to={`/dietas/plan/${p.id}`} className="flex min-h-16 items-center gap-3 rounded-2xl bg-surface px-5 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="block text-sm text-muted">{whole(p.target.kcal)} kcal al día</span>
                </span>
                <ChevronRight size={20} className="text-muted" aria-hidden />
              </Link>
            ))}
            {plans.length === 0 && (
              <p className="text-pretty text-muted">Genera un plan para toda la semana o parte de una plantilla.</p>
            )}
            <Button variant={plans.length ? 'secondary' : 'primary'} onClick={() => navigate('/dietas/generar')}>
              <Sparkles size={20} aria-hidden />
              Generar plan semanal
            </Button>
          </div>

          <h2 className="mt-8 mb-1 text-lg font-semibold">Plantillas</h2>
          <ul className="divide-y divide-line">
            {DIET_TEMPLATES.map((t) => (
              <li key={t.id}>
                <Link to={`/dietas/plantilla/${t.id}`} className="flex items-center gap-3 py-3.5">
                  <span className="flex-1">
                    <span className="block font-medium">{t.name}</span>
                    <span className="block text-sm text-pretty text-muted">{t.summary}</span>
                  </span>
                  <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-8 text-sm text-pretty text-muted">
        Son cálculos orientativos y no sustituyen a un profesional. Consulta antes si estás embarazada, tienes una enfermedad o has
        tenido problemas con la alimentación.
      </p>

      <Sheet open={editing} title="Preferencias" onClose={() => setEditing(false)}>
        <PreferencesForm value={preferences} />
      </Sheet>
    </main>
  )
}
