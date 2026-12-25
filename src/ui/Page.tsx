import type { ReactNode } from 'react'
import { ChevronLeft, CircleQuestionMark, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useGoBack } from './navigation'

export function Page({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-40">
      {/* Con la letra muy grande, los botones bajan de línea en vez de salirse. */}
      <header className="mb-6 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h1 className="min-w-[7ch] flex-1 text-2xl font-bold tracking-tight">{title}</h1>
        {action}
      </header>
      {children}
    </main>
  )
}

/** Abre la ayuda por la parte que trata de esta pantalla. */
export const HelpLink = ({ from }: { from: string }) => (
  <Link to={`/ayuda?de=${from}`} aria-label="Ayuda" className="-mr-2 grid size-12 shrink-0 place-items-center rounded-full text-muted">
    <CircleQuestionMark size={26} aria-hidden />
  </Link>
)

/** `to` es la pantalla a la que se va si no hay otra anterior. */
export function BackButton({ to, onClick }: { to: string; onClick?: () => void }) {
  const goBack = useGoBack(to)
  return (
    <button
      type="button"
      onClick={onClick ?? goBack}
      aria-label="Volver"
      className="-ml-3 grid size-11 place-items-center rounded-full"
    >
      <ChevronLeft size={26} aria-hidden />
    </button>
  )
}

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <Icon size={26} className="mb-4 text-accent-ink" aria-hidden />
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 text-pretty text-muted">{children}</p>
    </div>
  )
}
