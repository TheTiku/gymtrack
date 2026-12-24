import type { ReactNode } from 'react'
import { ChevronLeft, type LucideIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function Page({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-40">
      <header className="mb-6 flex min-h-11 items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {action}
      </header>
      {children}
    </main>
  )
}

export function BackButton({ to }: { to: string }) {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      onClick={() => navigate(to)}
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
