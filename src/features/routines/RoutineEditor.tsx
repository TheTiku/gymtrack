import { useEffect, useRef, useState } from 'react'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Link2, Link2Off, Minus, Pencil, Plus, Trash2 } from 'lucide-react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { getExercise, MEASURE, measureOf } from '@/features/exercises/catalog'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { supersetLabels } from '@/features/workout/edits'
import { ExercisePicker } from '@/features/workout/ExercisePicker'
import { DEFAULT_REST, defaultRange, defaultSets } from '@/features/workout/progression'
import { clock } from '@/lib/time'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { useGoBack } from '@/ui/navigation'
import { Select } from '@/ui/Select'
import { Sheet } from '@/ui/Sheet'
import { formatReps, moveExercise, newDay, newRoutineExercise, saveRoutine, useRoutines, type RoutineDay, type RoutineExercise, type SavedRoutine } from './model'

const REST_OPTIONS = [0, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300]

export default function RoutineEditor() {
  const { owner } = useAccount()
  const { id = '' } = useParams()
  const { state } = useLocation()
  // Hecha desde cero, no se guarda hasta el primer cambio: quien se arrepiente no deja una rutina vacía.
  const [blank] = useState((): SavedRoutine => ({ id, name: 'Mi rutina', createdAt: Date.now(), days: [newDay('Día 1')] }))
  const routines = useRoutines(owner)
  const navigate = useNavigate()
  const goBack = useGoBack(`/rutina/${id}`)
  if (!routines) return null
  const routine = routines.find((r) => r.id === id) ?? (state?.blank && blank)
  // Recién creada todavía no se ha visto su pantalla: se abre en lugar de volver a la lista.
  const onDone = () => (state?.blank ? navigate(`/rutina/${id}`, { replace: true }) : goBack())
  return routine ? <Editor key={id} initial={routine} onDone={onDone} /> : <Navigate to="/entrenar" replace />
}

/** Edita una copia en memoria y la guarda en cada cambio: no hay botón de guardar que olvidar. */
function Editor({ initial, onDone }: { initial: SavedRoutine; onDone: () => void }) {
  const { owner, profile } = useAccount()
  const [routine, setRoutine] = useState(initial)
  const [dayId, setDayId] = useState(initial.days[0]?.id)
  const [picking, setPicking] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [dayMenu, setDayMenu] = useState<'closed' | 'options' | 'delete'>('closed')
  const saved = useRef(initial)

  useEffect(() => {
    if (routine === saved.current) return
    saved.current = routine
    void saveRoutine(owner, routine.id, { ...routine, name: routine.name.trim() || 'Mi rutina' })
  }, [routine])

  const day = routine.days.find((d) => d.id === dayId) ?? routine.days[0]
  const editDay = (change: (day: RoutineDay) => RoutineDay) =>
    setRoutine((r) => ({ ...r, days: r.days.map((d) => (d.id === day?.id ? change(d) : d)) }))
  const editExercises = (change: (list: RoutineExercise[]) => RoutineExercise[]) =>
    editDay((d) => ({ ...d, exercises: change(d.exercises) }))

  const index = day?.exercises.findIndex((e) => e.id === editing) ?? -1
  const selected = day?.exercises[index]

  function addDay() {
    const added = newDay(`Día ${routine.days.length + 1}`)
    setRoutine((r) => ({ ...r, days: [...r.days, added] }))
    setDayId(added.id)
  }

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Editar rutina</h1>
        <Button className="min-h-11! w-auto!" onClick={onDone}>
          Listo
        </Button>
      </div>
      <Field
        label="Nombre de la rutina"
        maxLength={60}
        value={routine.name}
        onChange={(e) => setRoutine((r) => ({ ...r, name: e.target.value }))}
      />

      <div className="mt-6 -mr-5 flex gap-2 overflow-x-auto pr-5 [scrollbar-width:none]" role="group" aria-label="Días">
        {routine.days.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={d.id === day?.id}
            onClick={() => setDayId(d.id)}
            className={`min-h-11 max-w-64 shrink-0 truncate rounded-full px-4 font-medium ${d.id === day?.id ? 'bg-accent text-on-accent' : 'bg-raised'}`}
          >
            {d.name || 'Sin nombre'}
          </button>
        ))}
        {routine.days.length < 7 && (
          <button
            type="button"
            onClick={addDay}
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-control px-4 font-medium"
          >
            <Plus size={18} aria-hidden /> Añadir día
          </button>
        )}
      </div>

      {day && (
        <section key={day.id} className="mt-5">
          {day.exercises.length === 0 ? (
            <p className="text-pretty text-muted">Elige los ejercicios de este día. La app te propone las series y el descanso.</p>
          ) : (
            <p className="text-sm text-pretty text-muted">
              Toca un ejercicio para cambiarlo{day.exercises.length > 1 && ' o arrástralo por los puntos para moverlo'}.
            </p>
          )}
          <ExerciseOrder exercises={day.exercises} onReorder={editExercises} onEdit={setEditing} />
          <div className="mt-4 space-y-2">
            <Button variant={day.exercises.length ? 'secondary' : 'primary'} onClick={() => setPicking(true)}>
              <Plus size={20} aria-hidden />
              Añadir ejercicios
            </Button>
            <Button variant="ghost" onClick={() => setDayMenu('options')}>
              <Pencil size={18} aria-hidden />
              {routine.days.length > 1 ? 'Cambiar nombre o borrar el día' : 'Cambiar nombre del día'}
            </Button>
          </div>
        </section>
      )}

      <ExercisePicker
        open={picking}
        onClose={() => setPicking(false)}
        onAdd={(ids) =>
          editExercises((list) => [
            ...list,
            ...ids.map((id) => newRoutineExercise(id, defaultSets(id), defaultRange(id, profile.goal), DEFAULT_REST[profile.goal])),
          ])
        }
      />

      <Sheet open={selected !== undefined} title={selected ? getExercise(selected.exerciseId).name : ''} onClose={() => setEditing(null)}>
        {selected && (
          <ExerciseSettings
            exercise={selected}
            hasNext={index < (day?.exercises.length ?? 0) - 1}
            onChange={(patch) => editExercises((list) => list.map((e) => (e.id === selected.id ? { ...e, ...patch } : e)))}
            onRemove={() => {
              editExercises((list) =>
                list
                  // Si cerraba una superserie, la anterior no debe engancharse a otro ejercicio.
                  .map((e, i) => (i === index - 1 && !selected.linkedToNext ? { ...e, linkedToNext: false } : e))
                  .filter((e) => e.id !== selected.id),
              )
              setEditing(null)
            }}
          />
        )}
      </Sheet>

      <Sheet open={dayMenu !== 'closed'} title={dayMenu === 'delete' ? '¿Seguro?' : 'Opciones del día'} onClose={() => setDayMenu('closed')}>
        {dayMenu === 'delete' ? (
          <div className="space-y-3">
            <p className="mb-5 text-pretty text-muted">Se borrará «{day?.name}» con sus ejercicios.</p>
            <Button
              variant="danger"
              onClick={() => {
                setRoutine((r) => ({ ...r, days: r.days.filter((d) => d.id !== day?.id) }))
                setDayMenu('closed')
              }}
            >
              Sí, borrar día
            </Button>
            <Button variant="secondary" onClick={() => setDayMenu('options')}>
              Cancelar
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Field
              label="Nombre del día"
              maxLength={40}
              value={day?.name ?? ''}
              onChange={(e) => editDay((d) => ({ ...d, name: e.target.value }))}
            />
            <Button onClick={() => setDayMenu('closed')}>Listo</Button>
            {routine.days.length > 1 && (
              <Button variant="ghost" className="text-danger!" onClick={() => setDayMenu('delete')}>
                Borrar este día
              </Button>
            )}
          </div>
        )}
      </Sheet>
    </main>
  )
}

interface OrderProps {
  exercises: RoutineExercise[]
  onReorder: (change: (list: RoutineExercise[]) => RoutineExercise[]) => void
  onEdit: (id: string) => void
}

function ExerciseOrder({ exercises, onReorder, onEdit }: OrderProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const labels = supersetLabels(exercises)

  const position = (id: unknown) => exercises.findIndex((e) => e.id === id) + 1
  const name = (id: unknown) => getExercise(exercises.find((e) => e.id === id)?.exerciseId ?? '').name
  const announcements: Announcements = {
    onDragStart: ({ active }) => `${name(active.id)}: posición ${position(active.id)} de ${exercises.length}.`,
    onDragOver: ({ active, over }) => (over ? `${name(active.id)}: posición ${position(over.id)}.` : undefined),
    onDragEnd: ({ active, over }) => `${name(active.id)} colocado en la posición ${position((over ?? active).id)}.`,
    onDragCancel: ({ active }) => `${name(active.id)} vuelve a su sitio.`,
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    onReorder((list) => {
      const at = (id: unknown) => list.findIndex((e) => e.id === id)
      return moveExercise(list, at(active.id), at(over.id))
    })
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable: 'Pulsa espacio para coger el ejercicio, las flechas para moverlo y espacio para soltarlo. Escape cancela.',
        },
      }}
    >
      <SortableContext items={exercises} strategy={verticalListSortingStrategy}>
        <ul className="mt-4 space-y-2">
          {exercises.map((e, i) => (
            <SortableExercise key={e.id} exercise={e} superset={labels[i] ?? null} onEdit={() => onEdit(e.id)} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

function SortableExercise({ exercise, superset, onEdit }: { exercise: RoutineExercise; superset: string | null; onEdit: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: exercise.id })
  const { name } = getExercise(exercise.exerciseId)
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex items-center rounded-2xl bg-surface ${isDragging ? 'relative z-10 outline-2 outline-accent' : ''}`}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Mover ${name}`}
        aria-roledescription="elemento ordenable"
        className="grid w-11 shrink-0 cursor-grab touch-none place-items-center self-stretch text-muted"
      >
        <GripVertical size={22} aria-hidden />
      </button>
      <button type="button" onClick={onEdit} className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pr-4 text-left">
        <ExerciseThumb id={exercise.exerciseId} className="size-12" />
        <span className="min-w-0 flex-1 break-words hyphens-auto">
          {superset && <span className="block text-sm font-semibold text-accent-ink">Superserie {superset}</span>}
          <span className="block leading-snug font-medium">{name}</span>
          <span className="block text-sm text-muted">
            {exercise.sets} {exercise.sets === 1 ? 'serie' : 'series'} de {formatReps(exercise.repRange)} {MEASURE[measureOf(exercise.exerciseId)].word}
          </span>
        </span>
      </button>
    </li>
  )
}

interface SettingsProps {
  exercise: RoutineExercise
  hasNext: boolean
  onChange: (patch: Partial<RoutineExercise>) => void
  onRemove: () => void
}

function ExerciseSettings({ exercise, hasNext, onChange, onRemove }: SettingsProps) {
  const { profile } = useAccount()
  const [low, high] = exercise.repRange
  const measure = measureOf(exercise.exerciseId)
  // De segundo en segundo no se acabaría nunca.
  const step = measure === 'segundos' ? 5 : 1
  const [min, max] = [step, measure === 'segundos' ? 300 : measure === 'minutos' ? 120 : 50]
  const word = MEASURE[measure].word[0]!.toUpperCase() + MEASURE[measure].word.slice(1)
  const gender = measure === 'reps' ? 'a' : 'o'
  return (
    <div className="space-y-3">
      <Stepper label="Series" value={exercise.sets} min={1} max={10} onChange={(sets) => onChange({ sets })} />
      <Stepper label={`${word} mínim${gender}s`} value={low} min={min} max={max} step={step} onChange={(v) => onChange({ repRange: [v, Math.max(v, high)] })} />
      <Stepper label={`${word} máxim${gender}s`} value={high} min={min} max={max} step={step} onChange={(v) => onChange({ repRange: [Math.min(low, v), v] })} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="font-medium">Descanso</span>
        <Select
          label="Descanso entre series"
          className="w-[10rem]"
          value={exercise.restSeconds}
          onChange={(e) => onChange({ restSeconds: Number(e.target.value) })}
        >
          {REST_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s ? `${clock(s)} min` : 'Sin descanso'}
            </option>
          ))}
        </Select>
      </div>
      {hasNext && (profile.expert || exercise.linkedToNext) && (
        <Button variant="secondary" onClick={() => onChange({ linkedToNext: !exercise.linkedToNext })}>
          {exercise.linkedToNext ? <Link2Off size={20} aria-hidden /> : <Link2 size={20} aria-hidden />}
          {exercise.linkedToNext ? 'Separar del siguiente' : 'Superserie con el siguiente'}
        </Button>
      )}
      <Button variant="danger" onClick={onRemove}>
        <Trash2 size={20} aria-hidden />
        Quitar ejercicio
      </Button>
    </div>
  )
}

interface StepperProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}

function Stepper({ label, value, min, max, step = 1, onChange }: StepperProps) {
  const button = 'grid size-11 place-items-center rounded-xl bg-raised transition active:scale-95 disabled:opacity-40'
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <span className="min-w-28 flex-1 font-medium">{label}</span>
      <span className="flex items-center gap-1">
        <button type="button" aria-label="Menos" disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} className={button}>
          <Minus size={20} aria-hidden />
        </button>
        <span className="w-12 text-center font-mono text-lg font-bold" aria-live="polite">
          {value}
        </span>
        <button type="button" aria-label="Más" disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))} className={button}>
          <Plus size={20} aria-hidden />
        </button>
      </span>
    </div>
  )
}
