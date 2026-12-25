import { useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { ExerciseList } from '@/features/exercises/ExerciseList'
import { Button } from '@/ui/Button'
import { Sheet } from '@/ui/Sheet'

interface Props {
  open: boolean
  onClose: () => void
  onAdd: (exerciseIds: string[]) => void
}

export function ExercisePicker({ open, onClose, onAdd }: Props) {
  const [picked, setPicked] = useState<string[]>([])
  const close = () => {
    setPicked([])
    onClose()
  }
  return (
    <Sheet open={open} title="Añadir ejercicios" onClose={close} tall>
      {/* Son más de 150 filas: solo se pintan con la ventana abierta. */}
      {open && (
        <ExerciseList
          isSelected={(id) => picked.includes(id)}
          onPick={({ id }) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))}
          trailing={({ id }) =>
            picked.includes(id) ? (
              <span className="grid size-7 place-items-center rounded-full bg-accent text-on-accent">
                <Check size={18} strokeWidth={3} aria-hidden />
              </span>
            ) : (
              <Plus size={22} className="mx-0.5 text-muted" aria-hidden />
            )
          }
        />
      )}
      {picked.length > 0 && (
        <div className="sticky bottom-0 -mx-5 mt-2 bg-surface px-5 pt-3 pb-1">
          <Button
            onClick={() => {
              onAdd(picked)
              close()
            }}
          >
            Añadir {picked.length} {picked.length === 1 ? 'ejercicio' : 'ejercicios'}
          </Button>
        </div>
      )}
    </Sheet>
  )
}
