import { useState } from 'react'
import { Pencil, Repeat2, Trash2, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { deleteRecord, updateRecord } from '@/db/local'
import { getExercise } from '@/features/exercises/catalog'
import { addSet, cleaned, patchEntry, patchSet, removeSet, repeatWorkout } from '@/features/workout/edits'
import type { SavedWorkout, Workout } from '@/features/workout/model'
import { startWorkout, useDraft } from '@/features/workout/session'
import { fromKg, toKg } from '@/lib/units'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { NumberInput } from '@/ui/NumberInput'
import { Sheet } from '@/ui/Sheet'

/** Repetir, corregir o borrar un entreno guardado. */
export function WorkoutActions({ workout }: { workout: SavedWorkout }) {
  const { owner } = useAccount()
  const navigate = useNavigate()
  const training = useDraft() !== null
  const [open, setOpen] = useState<'editar' | 'borrar' | null>(null)
  const close = () => setOpen(null)

  return (
    <div className="mt-8 space-y-3">
      {!training && (
        <Button
          onClick={() => {
            startWorkout(repeatWorkout(workout, Date.now()))
            navigate('/entreno')
          }}
        >
          <Repeat2 size={20} aria-hidden />
          Repetir este entreno
        </Button>
      )}
      <Button variant="secondary" onClick={() => setOpen('editar')}>
        <Pencil size={20} aria-hidden />
        Corregir
      </Button>
      <Button variant="ghost" className="text-danger!" onClick={() => setOpen('borrar')}>
        <Trash2 size={20} aria-hidden />
        Borrar entreno
      </Button>

      <Sheet open={open === 'editar'} title="Corregir entreno" tall onClose={close}>
        {open === 'editar' && (
          <WorkoutForm
            workout={workout}
            onSave={(next) => void updateRecord<Workout>('workouts', owner, workout.id, () => next).then(close)}
          />
        )}
      </Sheet>
      <Sheet open={open === 'borrar'} title="¿Borrar entreno?" onClose={close}>
        <p className="mb-5 text-pretty text-muted">
          Se borrará «{workout.name}» y dejará de contar en tus récords, gráficas y rachas. No se puede deshacer.
        </p>
        <div className="space-y-3">
          <Button
            variant="danger"
            onClick={() => {
              navigate('/historial', { replace: true })
              void deleteRecord('workouts', owner, workout.id)
            }}
          >
            Sí, borrar entreno
          </Button>
          <Button variant="secondary" onClick={close}>
            Cancelar
          </Button>
        </div>
      </Sheet>
    </div>
  )
}

function WorkoutForm({ workout, onSave }: { workout: SavedWorkout; onSave: (workout: Workout) => void }) {
  const { units } = useAccount().profile
  const [draft, setDraft] = useState<Workout>(() => {
    const { id: _, ...data } = workout
    return data
  })
  const result = cleaned(draft)

  return (
    <div className="space-y-6">
      <Field label="Nombre" maxLength={60} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
      {draft.exercises.map((entry) => {
        const { name } = getExercise(entry.exerciseId)
        let number = 0
        return (
          <section key={entry.id} aria-label={name}>
            <h3 className="mb-2 font-semibold">{name}</h3>
            <ul className="space-y-1.5">
              {entry.sets.map((set) => {
                const label = set.warmup ? 'Calentamiento' : `Serie ${++number}`
                return (
                  <li key={set.id} className="grid grid-cols-[2rem_1fr_auto_1fr_2.75rem] items-center gap-2">
                    <span className="text-center font-mono font-semibold" aria-hidden>
                      {set.warmup ? 'C' : number}
                    </span>
                    <NumberInput
                      label={`${name}, ${label}: peso en ${units}`}
                      value={set.weight === null ? null : fromKg(set.weight, units)}
                      placeholder={0}
                      max={2000}
                      onChange={(v) => setDraft((w) => patchSet(w, entry.id, set.id, { weight: v === null ? null : toKg(v, units) }))}
                    />
                    <span className="text-sm text-muted">{units} ×</span>
                    <NumberInput
                      label={`${name}, ${label}: repeticiones`}
                      value={set.reps}
                      placeholder={null}
                      integer
                      max={999}
                      onChange={(reps) => setDraft((w) => patchSet(w, entry.id, set.id, { reps: reps || null }))}
                    />
                    <button
                      type="button"
                      aria-label={`Quitar ${label.toLowerCase()} de ${name}`}
                      onClick={() => setDraft((w) => removeSet(w, entry.id, set.id))}
                      className="grid size-11 place-items-center rounded-full text-muted"
                    >
                      <X size={20} aria-hidden />
                    </button>
                  </li>
                )
              })}
            </ul>
            <button
              type="button"
              onClick={() => setDraft((w) => withDoneSets(addSet(w, entry.id)))}
              className="mt-1 min-h-11 px-1 text-sm font-semibold"
            >
              Añadir serie
            </button>
            <textarea
              aria-label={`Notas de ${name}`}
              placeholder="Notas"
              rows={1}
              maxLength={500}
              value={entry.notes}
              onChange={(e) => setDraft((w) => patchEntry(w, entry.id, { notes: e.target.value }))}
              className="field-sizing-content min-h-11 w-full resize-none rounded-lg bg-raised px-3 py-2.5 text-base placeholder:text-muted"
            />
          </section>
        )
      })}
      <div className="sticky bottom-0 -mx-5 bg-surface px-5 pt-3 pb-1">
        {result.exercises.length === 0 && <p className="mb-3 text-sm text-muted">Deja al menos una serie con repeticiones.</p>}
        <Button
          disabled={result.exercises.length === 0}
          onClick={() => onSave({ ...result, name: result.name.trim() || workout.name })}
        >
          Guardar cambios
        </Button>
      </div>
    </div>
  )
}

/** En un entreno ya terminado todas las series cuentan como hechas. */
const withDoneSets = (w: Workout): Workout => ({
  ...w,
  exercises: w.exercises.map((e) => ({ ...e, sets: e.sets.map((s) => (s.done ? s : { ...s, done: true })) })),
})
