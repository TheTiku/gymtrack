import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { duration } from '@/lib/time'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { Sheet } from '@/ui/Sheet'
import { idleTime, workedTime } from './activeTime'
import { discardWorkout, finishWorkout, type Draft } from './session'

function defaultName(startedAt: number) {
  const hour = new Date(startedAt).getHours()
  return `Entreno de ${hour >= 6 && hour < 13 ? 'mañana' : hour >= 13 && hour < 21 ? 'tarde' : 'noche'}`
}

export function FinishSheet({ open, draft, onClose }: { open: boolean; draft: Draft; onClose: () => void }) {
  const { workout } = draft
  const navigate = useNavigate()
  const [name, setName] = useState<string>()
  const [discarding, setDiscarding] = useState(false)
  const [busy, setBusy] = useState(false)
  const sets = workout.exercises.flatMap((e) => e.sets)
  const done = sets.filter((s) => s.done).length
  const pending = sets.length - done
  const fallback = workout.name || defaultName(workout.startedAt)

  const now = Date.now()
  const forgotten = idleTime(draft, now) > 0

  const close = () => {
    setDiscarding(false)
    onClose()
  }

  async function save() {
    setBusy(true)
    try {
      const id = await finishWorkout(name?.trim() || fallback)
      if (id) navigate(`/historial/${id}`, { replace: true, state: { justFinished: true } })
    } finally {
      setBusy(false)
    }
  }

  if (discarding)
    return (
      <Sheet open={open} title="¿Seguro?" onClose={close}>
        <p className="mb-5 text-pretty text-muted">Se borrará todo lo que has apuntado en este entreno.</p>
        <div className="space-y-3">
          <Button variant="danger" onClick={discardWorkout}>
            Sí, descartar entreno
          </Button>
          <Button variant="secondary" onClick={() => setDiscarding(false)}>
            Cancelar
          </Button>
        </div>
      </Sheet>
    )

  return (
    <Sheet open={open} title="Terminar entreno" onClose={close}>
      <div className="space-y-4">
        {done > 0 ? (
          <>
            {/* El de una rutina ya tiene el suyo; si hace falta, se cambia después en «Corregir». */}
            {!workout.name && <Field label="Nombre" maxLength={60} value={name ?? fallback} onChange={(e) => setName(e.target.value)} />}
            {forgotten && (
              <p className="text-pretty text-muted">
                Se quedó abierto sin usar. Ese rato no cuenta: se guardarán{' '}
                <span className="font-semibold text-ink">{duration(workedTime(draft, now))}</span>. Si no es correcto, podrás corregirlo después.
              </p>
            )}
            {pending > 0 && (
              <p className="text-pretty text-muted">
                {pending === 1 ? 'Hay 1 serie sin marcar, que no se guardará.' : `Hay ${pending} series sin marcar, que no se guardarán.`}
              </p>
            )}
            <Button loading={busy} onClick={save}>
              Guardar entreno
            </Button>
          </>
        ) : (
          <p className="text-pretty text-muted">Marca al menos una serie como hecha para poder guardar el entreno.</p>
        )}
        <Button variant="ghost" className="text-danger!" onClick={() => setDiscarding(true)}>
          Descartar entreno
        </Button>
      </div>
    </Sheet>
  )
}
