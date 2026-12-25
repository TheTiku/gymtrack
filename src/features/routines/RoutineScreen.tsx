import { useMemo, useState } from 'react'
import { Copy, EllipsisVertical, Pencil, Play, Trash2 } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { useWorkouts } from '@/features/workout/model'
import { useDraft } from '@/features/workout/session'
import { Button } from '@/ui/Button'
import { BackButton } from '@/ui/Page'
import { Sheet } from '@/ui/Sheet'
import { DayPreview } from './DayPreview'
import { copyRoutine, createRoutine, deleteRoutine, nextRoutineDay, useRoutines } from './model'
import { currentWeek, dayInWeek } from './program'
import { ProgramLink } from './ProgramLink'
import { routineFromTemplate, TEMPLATES } from './templates'
import { useStartDay } from './useStartDay'

const page = 'enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12'

export function RoutineScreen() {
  const { owner } = useAccount()
  const { id } = useParams()
  const routine = useRoutines(owner)
  const workouts = useWorkouts(owner)
  const draft = useDraft()
  const startDay = useStartDay()
  const navigate = useNavigate()
  const [menu, setMenu] = useState<'closed' | 'options' | 'delete'>('closed')

  if (!routine || !workouts) return null
  const current = routine.find((r) => r.id === id)
  if (!current) return <Navigate to="/entrenar" replace />

  const week = currentWeek(current, workouts)
  const next = nextRoutineDay([current], workouts)?.day.id
  const program = current.days.some((d) => d.exercises.length > 0) && <ProgramLink routine={current} workouts={workouts} />

  async function duplicate() {
    const copy = await createRoutine(owner, copyRoutine(current!, `${current!.name} (copia)`))
    setMenu('closed')
    navigate(`/rutina/${copy}`, { replace: true })
  }

  return (
    <main className={page}>
      <div className="flex items-center justify-between">
        <BackButton to="/entrenar" />
        <div className="-mr-3 flex items-center gap-1">
          <Button variant="secondary" className="min-h-11! w-auto! px-4!" onClick={() => navigate(`/rutina/${current.id}/editar`)}>
            <Pencil size={18} aria-hidden />
            Editar
          </Button>
          <button type="button" onClick={() => setMenu('options')} aria-label="Duplicar o borrar la rutina" className="grid size-11 place-items-center rounded-full">
            <EllipsisVertical size={24} aria-hidden />
          </button>
        </div>
      </div>
      <h1 className="mt-1 mb-5 text-2xl font-bold tracking-tight text-balance">{current.name}</h1>
      <div className="space-y-4">
        {current.program && program}
        {current.days.map((day) => (
          <DayPreview
            key={day.id}
            day={dayInWeek(day, week)}
            action={
              day.exercises.length > 0 &&
              !draft && (
                <Button variant={day.id === next ? 'primary' : 'secondary'} aria-label={`Empezar ${day.name}`} onClick={() => startDay(current.id, day, week)}>
                  <Play size={18} fill="currentColor" aria-hidden />
                  Empezar
                </Button>
              )
            }
          />
        ))}
        {draft && (
          <Button onClick={() => navigate('/entreno')}>
            <Play size={18} fill="currentColor" aria-hidden />
            Continuar el entreno en curso
          </Button>
        )}
        {/* Es opcional: hasta que se empieza, primero los días. */}
        {!current.program && program}
      </div>

      <Sheet open={menu !== 'closed'} title={menu === 'delete' ? '¿Seguro?' : current.name} onClose={() => setMenu('closed')}>
        {menu === 'delete' ? (
          <div className="space-y-3">
            <p className="mb-5 text-pretty text-muted">
              Se borrará la rutina «{current.name}». Los entrenos que ya has hecho con ella se conservan.
            </p>
            <Button variant="danger" onClick={() => void deleteRoutine(owner, current.id)}>
              Sí, borrar rutina
            </Button>
            <Button variant="secondary" onClick={() => setMenu('options')}>
              Cancelar
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Button variant="secondary" onClick={duplicate}>
              <Copy size={20} aria-hidden />
              Duplicar
            </Button>
            <Button variant="danger" onClick={() => setMenu('delete')}>
              <Trash2 size={20} aria-hidden />
              Borrar
            </Button>
          </div>
        )}
      </Sheet>
    </main>
  )
}

export function TemplateScreen() {
  const { owner } = useAccount()
  const { id } = useParams()
  const navigate = useNavigate()
  const template = TEMPLATES.find((t) => t.id === id)
  const routine = useMemo(() => template && routineFromTemplate(template), [template])
  const [busy, setBusy] = useState(false)
  if (!template || !routine) return <Navigate to="/entrenar" replace />

  return (
    <main className={`${page} pb-32`}>
      <BackButton to="/entrenar" />
      <h1 className="mt-1 text-2xl font-bold tracking-tight">{template.name}</h1>
      <p className="mt-1 mb-5 text-pretty text-muted">{template.summary}</p>
      <div className="space-y-4">
        {routine.days.map((day) => (
          <DayPreview key={day.id} day={day} />
        ))}
      </div>
      <SaveBar
        label="Añadir a mis rutinas"
        busy={busy}
        onSave={async () => {
          setBusy(true)
          navigate(`/rutina/${await createRoutine(owner, copyRoutine(routine))}`, { replace: true })
        }}
      />
    </main>
  )
}

export const SaveBar = ({ label, busy, onSave }: { label: string; busy: boolean; onSave: () => void }) => (
  <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)]">
    <div className="mx-auto max-w-lg px-5 py-3">
      <Button loading={busy} onClick={onSave}>
        {label}
      </Button>
    </div>
  </div>
)
