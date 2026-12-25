import { useState } from 'react'
import { ChevronRight, ClipboardList, Pencil, Plus, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { StartButton } from '@/features/workout/StartButton'
import { Button } from '@/ui/Button'
import { EmptyState } from '@/ui/Page'
import { Sheet } from '@/ui/Sheet'
import { createRoutine, newDay, useRoutines } from './model'
import { TEMPLATES } from './templates'

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function RoutineList() {
  const { owner } = useAccount()
  const routines = useRoutines(owner)
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  if (!routines) return null

  async function createBlank() {
    const id = await createRoutine(owner, { name: 'Mi rutina', createdAt: Date.now(), days: [newDay('Día 1')] })
    navigate(`/rutina/${id}/editar`)
  }

  return (
    <>
      <div className="space-y-3">
        {routines.map((r) => (
          <Link key={r.id} to={`/rutina/${r.id}`} className="flex min-h-18 items-center gap-3 rounded-2xl bg-surface px-4 py-3">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{r.name}</span>
              <span className="block truncate text-sm text-muted">
                {plural(r.days.length, 'día', 'días')}: {r.days.map((d) => d.name).join(', ')}
              </span>
            </span>
            <ChevronRight size={20} className="text-muted" aria-hidden />
          </Link>
        ))}
        {routines.length === 0 && (
          <EmptyState icon={ClipboardList} title="Aún no tienes rutinas">
            Una rutina te dice qué ejercicios hacer cada día. Elige una de las preparadas o crea la tuya.
          </EmptyState>
        )}
        <Button variant="secondary" onClick={() => setCreating(true)}>
          <Plus size={20} aria-hidden />
          Crear una rutina
        </Button>
        <StartButton secondary />
      </div>

      <h2 className="mt-8 mb-1 text-lg font-semibold">Rutinas preparadas</h2>
      <ul className="divide-y divide-line">
        {TEMPLATES.map((t) => (
          <li key={t.id}>
            <Link to={`/plantilla/${t.id}`} className="flex items-center gap-3 py-3.5">
              <span className="flex-1">
                <span className="block text-lg font-semibold">{t.name}</span>
                <span className="block text-pretty text-muted">{t.summary}</span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <Sheet open={creating} title="Crear una rutina" onClose={() => setCreating(false)}>
        <div className="space-y-3">
          <Button onClick={() => navigate('/generar')}>
            <Sparkles size={20} aria-hidden />
            Que me la haga la app
          </Button>
          <Button variant="secondary" onClick={createBlank}>
            <Pencil size={20} aria-hidden />
            Hacerla yo
          </Button>
        </div>
      </Sheet>
    </>
  )
}
