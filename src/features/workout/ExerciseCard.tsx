import { useRef, useState } from 'react'
import { ArrowDown, ArrowLeftRight, ArrowUp, Check, ChevronDown, ChevronRight, EllipsisVertical, Flame, Link2, Link2Off, NotebookPen, Plus, Trash2, TrendingUp } from 'lucide-react'
import { useAccount } from '@/app/account'
import { getExercise, isUnloaded, MEASURE, measureOf, type Measure } from '@/features/exercises/catalog'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { ExerciseList } from '@/features/exercises/ExerciseList'
import type { Units } from '@/features/profile/profile'
import { clock, shortDate } from '@/lib/time'
import { formatWeight, fromKg, toKg } from '@/lib/units'
import { Button } from '@/ui/Button'
import { NumberInput } from '@/ui/NumberInput'
import { Select } from '@/ui/Select'
import { Sheet } from '@/ui/Sheet'
import { addSet, moveEntry, patchEntry, patchSet, removeEntry, removeSet, replaceEntry } from './edits'
import { workingSets, type WorkingSet, type WorkoutExercise, type WorkoutSet } from './model'
import { PlatesRow } from './PlatesRow'
import { formatReps } from '@/features/routines/model'
import { proposedValues, suggestComeback, suggestLight, suggestNext, type Suggestion } from './progression'
import { editWorkout } from './session'
import { startWeightText } from './startWeight'
import { SetSummary } from './SetSummary'

const REST_OPTIONS = [0, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300]
const RPE_OPTIONS = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10]
const COLUMNS = {
  simple: 'grid grid-cols-[min(2.25rem,12vw)_minmax(0,1fr)_minmax(0,1fr)_min(3.25rem,17vw)] items-center gap-2',
  // El cardio no lleva peso.
  simpleCardio: 'grid grid-cols-[min(2.25rem,12vw)_minmax(0,1fr)_min(3.25rem,17vw)] items-center gap-2',
  expertCardio: 'grid grid-cols-[min(2.25rem,12vw)_minmax(0,1fr)_min(3.5rem,18vw)_min(3rem,15vw)] items-center gap-1.5',
  expert: 'grid grid-cols-[min(2.25rem,12vw)_minmax(0,1fr)_minmax(0,1fr)_min(3.5rem,18vw)_min(3rem,15vw)] items-center gap-1.5',
}

export interface ExerciseCardProps {
  entry: WorkoutExercise
  superset: string | null
  /** Entreno de una semana suave. */
  light?: boolean
  hasNext: boolean
  canMoveUp: boolean
  canMoveDown: boolean
  /** Series de la última sesión con este ejercicio. */
  last: WorkingSet[] | undefined
  /** Esa vez dijo que le había sobrado. */
  easy: boolean
  /** Días sin entrenar desde esa sesión (ver `daysOff` en model.ts). */
  daysOff: number
  /** Lo último que se apuntó en sus notas otro día. */
  note: { text: string; at: number } | null
  onShowExercise: () => void
  onToggleSet: (setId: string, values: Partial<WorkoutSet>) => void
}

export function ExerciseCard({ entry, superset, light, hasNext, canMoveUp, canMoveDown, last, easy, daysOff, note, onShowExercise, onToggleSet }: ExerciseCardProps) {
  const { profile } = useAccount()
  const { units, expert = false } = profile
  const exercise = getExercise(entry.exerciseId)
  const measure = measureOf(exercise.id)
  const cardio = exercise.primary === 'cardio'
  const columns = COLUMNS[`${expert ? 'expert' : 'simple'}${cardio ? 'Cardio' : ''}`]
  const suggestion =
    suggestComeback(last ?? [], daysOff, exercise, units, entry.repRange) ??
    (light ? suggestLight(last ?? [], exercise, units, entry.repRange) : suggestNext(last ?? [], exercise, profile, entry.repRange, easy))
  const [menuOpen, setMenuOpen] = useState(false)
  const [noting, setNoting] = useState(false)
  const [replacing, setReplacing] = useState(false)
  const [setMenu, setSetMenu] = useState<string | null>(null)
  /** Terminado, se pliega para dejar a la vista lo que falta; se abre al tocarlo. */
  const [reopened, setReopened] = useState(false)
  const move = (step: -1 | 1) => {
    editWorkout((w) => moveEntry(w, entry.id, step))
    setMenuOpen(false)
    requestAnimationFrame(() => document.getElementById(entry.id)?.scrollIntoView({ behavior: 'smooth' }))
  }
  const bodyweight = isUnloaded(exercise)
  const propose = (index: number) => proposedValues(entry.sets, index, suggestion, units, entry.repRange?.[0])
  const next = entry.sets.findIndex((s) => !s.done)
  // Solo la primera vez, y no a quien ya pide todo el detalle. La cantidad no se separa de su unidad.
  const startHint = last || expert ? null : startWeightText(exercise, units)?.replace(/(\d) /g, '$1\u00a0')
  const nextWeight = next < 0 ? null : (entry.sets[next]!.weight ?? propose(next).weight)

  const done = workingSets(entry)
  if (!reopened && done.length > 0 && next < 0)
    return (
      <section id={entry.id} aria-label={exercise.name} className="scroll-mt-20 rounded-2xl bg-surface">
        <button type="button" aria-expanded={false} onClick={() => setReopened(true)} className="flex min-h-16 w-full items-center gap-3 p-3 text-left">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
            <Check size={22} strokeWidth={3} aria-label="Terminado" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[min(1rem,5.3vw)] leading-snug font-semibold hyphens-auto">{exercise.name}</span>
            <span className="block text-sm">
              <SetSummary sets={done} units={units} id={exercise.id} />
            </span>
          </span>
          <ChevronDown size={22} className="shrink-0 text-muted" aria-hidden />
        </button>
        {!light && (
          <EasyButton
            pressed={entry.easy ?? false}
            before={Math.max(...done.map((s) => s.weight))}
            next={suggestNext(done, exercise, profile, entry.repRange, true)!}
            units={units}
            measure={measure}
            onToggle={() => editWorkout((w) => patchEntry(w, entry.id, { easy: !entry.easy }))}
          />
        )}
      </section>
    )

  return (
    <section id={entry.id} aria-label={exercise.name} className="scroll-mt-20 rounded-2xl bg-surface p-3">
      <header className="flex items-center gap-3">
        <button type="button" onClick={onShowExercise} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <ExerciseThumb id={exercise.id} />
          <span className="min-w-0">
            {superset && <span className="block text-sm font-semibold text-accent-ink">Superserie {superset}</span>}
            <span className="block text-[min(1rem,5.3vw)] leading-snug font-semibold hyphens-auto">{exercise.name}</span>
            {!last && <span className="block text-sm text-accent-ink">Ver cómo se hace</span>}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label={`Opciones de ${exercise.name}`}
          className="-mr-1 grid size-11 shrink-0 place-items-center rounded-full text-muted"
        >
          <EllipsisVertical size={22} aria-hidden />
        </button>
      </header>

      <div className="mt-3 space-y-1.5 px-1 text-pretty">
        {last ? (
          <p className="text-muted">
            La última vez: <SetSummary sets={last} units={units} id={exercise.id} />
          </p>
        ) : (
          entry.repRange && <p className="text-muted">Haz {formatReps(entry.repRange)} {MEASURE[measure].word} en cada serie.</p>
        )}
        {startHint && <p>{startHint}</p>}
        {note && (
          <p className="break-words whitespace-pre-wrap text-muted">
            Tu nota del {shortDate(note.at)}: <span className="text-ink">{note.text}</span>
          </p>
        )}
        {suggestion && (
          <p className="flex items-start gap-2 font-semibold text-accent-ink">
            <TrendingUp size={20} className="mt-0.5 shrink-0" aria-hidden />
            {suggestionText(suggestion, units, measure)}
          </p>
        )}
      </div>

      <div className={`${columns} mt-4 mb-1.5 text-center text-[min(0.875rem,4.4vw)] break-words hyphens-auto text-muted`} aria-hidden>
        <span />
        {!cardio && <span>{bodyweight ? `Extra (${units})` : `Peso (${units})`}</span>}
        <span className="first-letter:uppercase">{measure !== 'reps' ? (
            MEASURE[measure].word
          ) : expert ? (
            'Reps'
          ) : (
            <>
              <span className="max-[350px]:hidden">Repeticiones</span>
              <span className="min-[351px]:hidden">Reps</span>
            </>
          )}</span>
        {expert && <span>RPE</span>}
        <span>Hecha</span>
      </div>
      <ul className="space-y-1.5">
        {entry.sets.map((set, index) => (
          <SetRow
            key={set.id}
            set={set}
            number={entry.sets.slice(0, index + 1).filter((s) => !s.warmup).length}
            proposed={propose(index)}
            weightOptional={bodyweight}
            measure={measure}
            cardio={cardio}
            columns={columns}
            units={units}
            expert={expert}
            onChange={(patch) => editWorkout((w) => patchSet(w, entry.id, set.id, patch))}
            onToggle={(values) => {
              if (values.done) setReopened(false)
              onToggleSet(set.id, values)
            }}
            onMenu={() => setSetMenu(set.id)}
          />
        ))}
      </ul>
      {expert && exercise.equipment === 'barra' && nextWeight ? <PlatesRow exerciseId={exercise.id} weight={nextWeight} /> : null}

      <button
        type="button"
        onClick={() => editWorkout((w) => addSet(w, entry.id))}
        className="mt-2 flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl font-semibold"
      >
        <Plus size={20} aria-hidden /> Añadir serie
      </button>
      {(noting || entry.notes) && <textarea
        autoFocus={noting}
        onFocus={() => setNoting(true)}
        onBlur={() => setNoting(false)}
        aria-label={`Notas de ${exercise.name}`}
        placeholder="Por ejemplo: asiento en el 4"
        rows={1}
        maxLength={500}
        value={entry.notes}
        onChange={(e) => editWorkout((w) => patchEntry(w, entry.id, { notes: e.target.value }))}
        className="mt-1.5 field-sizing-content min-h-11 w-full resize-none rounded-lg bg-raised px-3 py-2.5 text-base placeholder:text-muted"
      />}

      <Sheet open={menuOpen} title={exercise.name} onClose={() => setMenuOpen(false)}>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <span className="font-medium">Descanso entre series</span>
            <Select
              label="Descanso entre series"
              value={entry.restSeconds}
              onChange={(e) => editWorkout((w) => patchEntry(w, entry.id, { restSeconds: Number(e.target.value) }))}
              className="w-[10rem]"
            >
              {REST_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s ? `${clock(s)} min` : 'Sin descanso'}
                </option>
              ))}
            </Select>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setMenuOpen(false)
              setReplacing(true)
            }}
          >
            <ArrowLeftRight size={20} aria-hidden />
            Cambiar por otro ejercicio
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              editWorkout((w) => addSet(w, entry.id, true))
              setMenuOpen(false)
            }}
          >
            <Flame size={20} aria-hidden />
            Añadir calentamiento
          </Button>
          {!entry.notes && !noting && (
            <Button
              variant="secondary"
              onClick={() => {
                setNoting(true)
                setMenuOpen(false)
              }}
            >
              <NotebookPen size={20} aria-hidden />
              Escribir una nota
            </Button>
          )}
          {(canMoveUp || canMoveDown) && (
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" disabled={!canMoveUp} onClick={() => move(-1)}>
                <ArrowUp size={20} aria-hidden />
                Subir
              </Button>
              <Button variant="secondary" disabled={!canMoveDown} onClick={() => move(1)}>
                <ArrowDown size={20} aria-hidden />
                Bajar
              </Button>
            </div>
          )}
          {hasNext && (expert || entry.linkedToNext) && (
            <Button
              variant="secondary"
              onClick={() => {
                editWorkout((w) => patchEntry(w, entry.id, { linkedToNext: !entry.linkedToNext }))
                setMenuOpen(false)
              }}
            >
              {entry.linkedToNext ? <Link2Off size={20} aria-hidden /> : <Link2 size={20} aria-hidden />}
              {entry.linkedToNext ? 'Separar del siguiente' : 'Superserie con el siguiente'}
            </Button>
          )}
          <RemoveExercise
            needsConfirm={entry.sets.some((s) => s.done)}
            onRemove={() => editWorkout((w) => removeEntry(w, entry.id))}
          />
        </div>
      </Sheet>

      <Sheet open={replacing} title="Cambiar ejercicio" tall onClose={() => setReplacing(false)}>
        {replacing && (
          <>
            <p className="mb-4 text-sm text-pretty text-muted">
              {entry.sets.some((s) => s.done)
                ? 'Las series que ya has hecho se conservan y el nuevo se añade detrás.'
                : `En lugar de ${exercise.name}. Mismas series y descanso.`}
            </p>
            <ExerciseList
              initialMuscle={exercise.primary}
              onPick={({ id }) => {
                if (id !== entry.exerciseId) editWorkout((w) => replaceEntry(w, entry.id, id))
                setReplacing(false)
              }}
              trailing={() => <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />}
            />
          </>
        )}
      </Sheet>

      <SetMenu entry={entry} setId={setMenu} onClose={() => setSetMenu(null)} />
    </section>
  )
}

/** Para subir antes de lo previsto. Dice enseguida qué cambiará, y otro toque lo deshace. */
function EasyButton({ pressed, before, next, units, measure, onToggle }: { pressed: boolean; before: number; next: Suggestion; units: Units; measure: Measure; onToggle: () => void }) {
  const target = next.weight > before ? formatWeight(next.weight, units) : `${next.reps} ${MEASURE[measure].word}`
  return (
    <button type="button" aria-pressed={pressed} onClick={onToggle} className="flex min-h-12 w-full flex-wrap items-center gap-x-2 border-t border-line px-4 py-2.5 text-left">
      <TrendingUp size={20} className={`shrink-0 ${pressed ? 'text-accent-ink' : 'text-muted'}`} aria-hidden />
      <span className={`font-semibold ${pressed ? 'text-accent-ink' : ''}`}>Me ha sobrado</span>
      {pressed && <span className="text-muted">{next.action === 'dominado' ? 'Prueba otro más difícil' : `La próxima vez: ${target}`}</span>}
    </button>
  )
}

function suggestionText({ weight, reps, action }: Suggestion, units: Units, measure: Measure) {
  const target = weight > 0 ? `${formatWeight(weight, units)}\u00a0×\u00a0${reps}` : `${reps} ${MEASURE[measure].word}`
  if (action === 'mas_peso') return `Hoy sube el peso: ${target}`
  if (action === 'mas_reps') return `Hoy intenta ${target}`
  if (action === 'sobrado') return `La última vez te sobró. Hoy, ${target}`
  if (action === 'vuelta') return `Has parado unas semanas. Empieza con ${target}`
  if (action === 'suave') return `Semana suave: ${target}`
  if (action === 'dominado') return `Ya lo dominas. Repite ${target} o cámbialo por otro más difícil.`
  return `Hoy repite ${target}`
}

function RemoveExercise({ needsConfirm, onRemove }: { needsConfirm: boolean; onRemove: () => void }) {
  const [asking, setAsking] = useState(false)
  return (
    <>
      {asking && <p className="text-pretty text-muted">¿Seguro? Se perderán las series que ya has hecho.</p>}
      <Button variant="danger" onClick={() => (needsConfirm && !asking ? setAsking(true) : onRemove())}>
        <Trash2 size={20} aria-hidden />
        {asking ? 'Sí, quitar ejercicio' : 'Quitar ejercicio'}
      </Button>
    </>
  )
}

function SetMenu({ entry, setId, onClose }: { entry: WorkoutExercise; setId: string | null; onClose: () => void }) {
  const set = entry.sets.find((s) => s.id === setId)
  return (
    <Sheet open={set !== undefined} title="Opciones de la serie" onClose={onClose}>
      {set && (
        <div className="space-y-3">
          <Button
            variant="secondary"
            onClick={() => {
              editWorkout((w) => patchSet(w, entry.id, set.id, { warmup: !set.warmup }))
              onClose()
            }}
          >
            {set.warmup ? 'Contar como serie normal' : 'Marcar como calentamiento'}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              editWorkout((w) => removeSet(w, entry.id, set.id))
              onClose()
            }}
          >
            <Trash2 size={20} aria-hidden />
            Eliminar serie
          </Button>
        </div>
      )}
    </Sheet>
  )
}

interface SetRowProps {
  set: WorkoutSet
  number: number
  proposed: { weight: number | null; reps: number | null }
  weightOptional: boolean
  measure: Measure
  cardio: boolean
  columns: string
  units: Units
  expert: boolean
  onChange: (patch: Partial<WorkoutSet>) => void
  onToggle: (values: Partial<WorkoutSet>) => void
  onMenu: () => void
}

function SetRow({ set, number, proposed, weightOptional, measure, cardio, columns, units, expert, onChange, onToggle, onMenu }: SetRowProps) {
  const weightRef = useRef<HTMLInputElement>(null)
  const repsRef = useRef<HTMLInputElement>(null)
  const name = set.warmup ? 'Calentamiento' : `Serie ${number}`
  // Lo que falta por escribir para dar la serie por hecha: sin decirlo, el botón parece roto.
  const [missing, setMissing] = useState<'weight' | 'reps' | null>(null)

  function toggle() {
    if (set.done) return onToggle({ done: false })
    const weight = set.weight ?? proposed.weight ?? (weightOptional ? 0 : null)
    const reps = set.reps || proposed.reps
    if (weight === null || !reps) {
      setMissing(weight === null ? 'weight' : 'reps')
      return (weight === null ? weightRef : repsRef).current?.focus()
    }
    onToggle({ done: true, weight, reps })
  }

  return (
    <li className={`${columns} rounded-xl transition-colors ${set.done ? 'bg-accent/15' : ''}`}>
      <button
        type="button"
        onClick={onMenu}
        aria-label={`${name}: opciones`}
        className={`min-h-12 rounded-lg text-lg font-semibold ${set.warmup ? 'text-muted' : ''}`}
      >
        {set.warmup ? 'C' : number}
      </button>
      {!cardio && <NumberInput
        ref={weightRef}
        label={`${name}: peso en ${units}`}
        value={set.weight === null ? null : fromKg(set.weight, units)}
        placeholder={proposed.weight === null ? null : fromKg(proposed.weight, units)}
        max={2000}
        onChange={(value) => {
          setMissing(null)
          onChange(value === null ? { weight: null, done: set.done && weightOptional } : { weight: toKg(value, units) })
        }}
      />}
      <NumberInput
        ref={repsRef}
        label={`${name}: ${MEASURE[measure].word}`}
        value={set.reps}
        placeholder={proposed.reps}
        integer
        max={999}
        onChange={(reps) => {
          setMissing(null)
          onChange(reps ? { reps } : { reps: null, done: false })
        }}
      />
      {expert && <select
        aria-label={`${name}: RPE, esfuerzo percibido`}
        value={set.rpe ?? ''}
        onChange={(e) => onChange({ rpe: e.target.value ? Number(e.target.value) : null })}
        className="min-h-11 w-full appearance-none rounded-lg bg-raised text-center font-mono text-base font-semibold [text-align-last:center]"
      >
        <option value="">–</option>
        {RPE_OPTIONS.map((v) => (
          <option key={v} value={v}>
            {String(v).replace('.', ',')}
          </option>
        ))}
      </select>}
      <button
        type="button"
        onClick={toggle}
        aria-label={`${name}: hecha`}
        aria-pressed={set.done}
        className={`grid min-h-12 place-items-center rounded-xl transition active:scale-90 ${set.done ? 'bg-accent text-on-accent' : 'border border-control text-muted'}`}
      >
        <Check size={26} strokeWidth={3} aria-hidden />
      </button>
      {missing && (
        <p className="col-span-full px-1 pb-1.5 font-medium text-accent-ink" role="alert">
          {missing === 'weight' ? 'Escribe antes el peso que has levantado.' : `Escribe antes ${measure === 'reps' ? 'cuántas' : 'cuántos'} ${MEASURE[measure].word} has hecho.`}
        </p>
      )}
    </li>
  )
}
