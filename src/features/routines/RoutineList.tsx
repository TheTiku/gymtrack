import { useState } from 'react'
import { ChevronRight, ClipboardList, Pencil, Plus, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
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
            Crea una a tu medida, deja que la app te proponga una o parte de una plantilla.
          </EmptyState>
        )}
        <Button variant={routines.length ? 'secondary' : 'primary'} onClick={() => setCreating(true)}>
          <Plus size={20} aria-hidden />
          Nueva rutina
        </Button>
      </div>

      <h2 className="mt-8 mb-3 text-lg font-semibold">Plantillas</h2>
      <ul className="divide-y divide-line">
        {TEMPLATES.map((t) => (
          <li key={t.id}>
            <Link to={`/plantilla/${t.id}`} className="flex items-center gap-3 py-3.5">
              <span className="flex-1">
                <span className="block font-medium">{t.name}</span>
                <span className="block text-sm text-pretty text-muted">{t.summary}</span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <Sheet open={creating} title="Nueva rutina" onClose={() => setCreating(false)}>
        <div className="space-y-3">
          <Button onClick={() => navigate('/generar')}>
            <Sparkles size={20} aria-hidden />
            Generar según mi objetivo
          </Button>
          <Button variant="secondary" onClick={createBlank}>
            <Pencil size={20} aria-hidden />
            Crear desde cero
          </Button>
        </div>
      </Sheet>
    </>
  )
}
