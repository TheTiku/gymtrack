import { CalendarDays, ChevronRight, SlidersHorizontal, Sparkles, Utensils, type LucideIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { Button } from '@/ui/Button'
import { HelpLink, Page } from '@/ui/Page'
import { DaySection } from './DaySection'
import { currentPlan, useDiet, useMealPlans } from './store'

/** Solo lo de hoy. Objetivo, gustos y planes se cambian de vez en cuando: están en "Planes y ajustes". */
export default function DietScreen() {
  const { owner, profile } = useAccount()
  const diet = useDiet()
  const plans = useMealPlans(owner)
  const navigate = useNavigate()
  if (!diet || !plans) return null

  if (!diet.targets)
    return (
      <Page title="Dietas" action={<HelpLink from="comida" />}>
        <section className="rounded-3xl bg-surface p-5">
          <Utensils size={28} className="mb-3 text-accent-ink" aria-hidden />
          <h2 className="text-2xl font-bold">¿Cuánto deberías comer?</h2>
          <p className="mt-1 mb-4 text-pretty text-muted">
            Contesta unas preguntas sobre ti y te diremos cuánto comer al día. Después podrás tener un menú para toda la semana.
          </p>
          <Button className="min-h-16! text-xl" onClick={() => navigate('/dietas/calculadora')}>
            Empezar
          </Button>
        </section>
        <Disclaimer />
      </Page>
    )

  const plan = currentPlan(plans, profile)
  return (
    <Page title="Dietas" action={<HelpLink from="comida" />}>
      {!plan && (
        <section className="mb-3 rounded-2xl bg-surface p-5">
          <h2 className="text-lg font-semibold">¿No sabes qué comer?</h2>
          <p className="mt-1 mb-4 text-pretty text-muted">Te preparamos un menú para toda la semana con tus calorías.</p>
          <Button onClick={() => navigate('/dietas/generar')}>
            <Sparkles size={20} aria-hidden />
            Crear mi menú
          </Button>
        </section>
      )}
      <DaySection target={diet.targets} plan={plan} />
      <div className="space-y-3">
        {plan && <Row to={`/dietas/plan/${plan.id}`} icon={CalendarDays} title="Menú de la semana" text="Todos los platos y la lista de la compra" />}
        <Row to="/dietas/planes" icon={SlidersHorizontal} title="Planes y ajustes" text="Tus calorías, tus gustos y otros planes" />
      </div>
    </Page>
  )
}

const Row = ({ to, icon: Icon, title, text }: { to: string; icon: LucideIcon; title: string; text: string }) => (
  <Link to={to} className="flex min-h-18 items-center gap-4 rounded-2xl bg-surface px-5 py-3">
    <Icon size={24} className="shrink-0 text-accent-ink" aria-hidden />
    <span className="flex-1">
      <span className="block font-semibold">{title}</span>
      <span className="block text-sm text-pretty text-muted">{text}</span>
    </span>
    <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
  </Link>
)

export const Disclaimer = () => (
  <p className="mt-8 text-sm text-pretty text-muted">
    Son cálculos orientativos y no sustituyen a un profesional. Consulta antes si estás embarazada, tienes una enfermedad o has tenido
    problemas con la alimentación.
  </p>
)
