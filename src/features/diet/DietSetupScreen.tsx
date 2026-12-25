import { useState } from 'react'
import { ChevronRight, Sparkles } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { saveProfile } from '@/features/profile/profile'
import { Button } from '@/ui/Button'
import { BackButton } from '@/ui/Page'
import { Select } from '@/ui/Select'
import { Sheet } from '@/ui/Sheet'
import { Disclaimer } from './DietScreen'
import { whole } from './MacroSummary'
import { describePreferences, PreferencesForm } from './PreferencesForm'
import { currentPlan, useDiet, useMealPlans } from './store'
import { DIET_TEMPLATES } from './templates'

/** Lo que se toca de vez en cuando: calorías, gustos y planes. */
export function DietSetupScreen() {
  const { owner, profile } = useAccount()
  const diet = useDiet()
  const plans = useMealPlans(owner)
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  if (!diet || !plans) return null
  const { targets, preferences } = diet
  if (!targets) return <Navigate to="/dietas" replace />
  // Al volver desde un plan se regresa aquí, no a la pantalla de hoy.
  const state = { from: '/dietas/planes' }

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to="/dietas" />
      <h1 className="mt-1 mb-5 text-2xl font-bold tracking-tight">Planes y ajustes</h1>

      <Link to="/dietas/calculadora" className="flex min-h-16 items-center gap-3 rounded-2xl bg-surface px-5 py-3">
        <span className="flex-1">
          <span className="block font-medium">Mi objetivo</span>
          <span className="block text-sm text-muted">{whole(targets.kcal)} calorías al día</span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
      </Link>
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="mt-3 flex min-h-16 w-full items-center gap-3 rounded-2xl bg-surface px-5 py-3 text-left"
      >
        <span className="flex-1">
          <span className="block font-medium">Qué como y qué no</span>
          <span className="block text-sm text-pretty text-muted">{describePreferences(preferences)}</span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
      </button>
      {targets.kcal > 3200 && preferences.mealsPerDay === 3 && (
        <p className="mt-2 text-sm text-pretty text-muted">
          Con tantas calorías, tres comidas quedan muy grandes. Prueba con cuatro o cinco.
        </p>
      )}

      <h2 className="mt-8 mb-3 text-lg font-semibold">Mis planes</h2>
      <div className="space-y-3">
        {plans.length > 1 && (
          <div>
            <p className="mb-2 text-pretty text-muted">Plan que sigues ahora</p>
            <Select
              label="Plan que sigues ahora"
              value={currentPlan(plans, profile)!.id}
              onChange={(e) => void saveProfile(owner, { dietPlan: e.target.value })}
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>
        )}
        {plans.map((p) => (
          <Link key={p.id} to={`/dietas/plan/${p.id}`} state={state} className="flex min-h-16 items-center gap-3 rounded-2xl bg-surface px-5 py-3">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{p.name}</span>
              <span className="block text-sm text-muted">{whole(p.target.kcal)} calorías al día</span>
            </span>
            <ChevronRight size={20} className="text-muted" aria-hidden />
          </Link>
        ))}
        <Button variant="secondary" onClick={() => navigate('/dietas/generar', { state })}>
          <Sparkles size={20} aria-hidden />
          Crear un plan nuevo
        </Button>
      </div>

      <h2 className="mt-8 mb-1 text-lg font-semibold">Planes preparados</h2>
      <ul className="divide-y divide-line">
        {DIET_TEMPLATES.map((t) => (
          <li key={t.id}>
            <Link to={`/dietas/plantilla/${t.id}`} state={state} className="flex items-center gap-3 py-3.5">
              <span className="flex-1">
                <span className="block font-medium">{t.name}</span>
                <span className="block text-sm text-pretty text-muted">{t.summary}</span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Disclaimer />

      <Sheet open={editing} title="Qué como y qué no" onClose={() => setEditing(false)}>
        <PreferencesForm value={preferences} />
      </Sheet>
    </main>
  )
}
