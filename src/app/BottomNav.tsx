import { Suspense } from 'react'
import { ChartLine, Dumbbell, House, Utensils } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { SessionBar } from '@/features/workout/SessionBar'
import { applyUpdate, pwaStore } from '@/lib/pwa'

/** Para una versión que llega con la app ya en uso; al entrar, la pide UpdateGate. */
function UpdateBar() {
  if (!pwaStore.use().updateReady) return null
  return (
    <div className="mx-auto flex max-w-lg items-center justify-between gap-3 border-b border-line pr-2 pl-5" role="status">
      <p className="text-sm">Hay una versión nueva</p>
      <button type="button" onClick={applyUpdate} className="min-h-12 px-3 text-sm font-semibold text-accent-ink">
        Actualizar
      </button>
    </div>
  )
}

const TABS = [
  { to: '/', label: 'Inicio', icon: House },
  { to: '/entrenar', label: 'Entrenar', icon: Dumbbell },
  { to: '/dietas', label: 'Dietas', icon: Utensils },
  { to: '/progreso', label: 'Progreso', icon: ChartLine },
]

export function TabLayout() {
  return (
    <>
      {/* Aquí, para que el menú no desaparezca mientras se descarga una sección. */}
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)]">
        <UpdateBar />
        <SessionBar />
        <nav aria-label="Principal">
        <ul className="mx-auto flex max-w-lg">
          {TABS.map(({ to, label, icon: Icon }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                className="flex min-h-17 flex-col items-center justify-center gap-1 text-[min(0.875rem,4.2vw)] font-medium text-muted transition-colors aria-[current=page]:text-accent-ink"
              >
                <Icon size={26} aria-hidden />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
        </nav>
      </div>
    </>
  )
}
