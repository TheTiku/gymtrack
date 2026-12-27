import { lazy, Suspense, useMemo, useState } from 'react'
import { ChevronDown, CircleQuestionMark, Dumbbell, Plus } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { getExercise, type Exercise } from '@/features/exercises/catalog'
import { ExerciseSheet } from '@/features/exercises/ExerciseSheet'
import { vibrate } from '@/lib/notify'
import { clock, useNow } from '@/lib/time'
import { useWakeLock } from '@/lib/wakeLock'
import { Sheet } from '@/ui/Sheet'
import { showBanner } from '@/ui/Banner'
import { Button } from '@/ui/Button'
import { EmptyState } from '@/ui/Page'
import { moveEntry, newEntry, patchSet, supersetLabels } from './edits'
import { ExerciseCard, type ExerciseCardProps } from './ExerciseCard'
import { ExercisePicker } from './ExercisePicker'
import { workedTime } from './activeTime'
import { FinishSheet } from './FinishSheet'
import { daysOff, lastNote, lastSession, useWorkouts, wasEasy, type Workout, type WorkoutSet } from './model'
import { DEFAULT_REST, defaultSets } from './progression'
import { findRecords, formatRecord, mainRecords, recordLabel, type PersonalRecord } from './records'
import { RestBar } from './RestBar'
import { editWorkout, setRest, startRest, useDraft, type Draft } from './session'

const HelpTopic = lazy(() => import('@/features/help/HelpTopic'))

export function LiveWorkoutScreen() {
  const { owner, profile } = useAccount()
  const draft = useDraft()
  const history = useWorkouts(owner)
  const navigate = useNavigate()
  const [picking, setPicking] = useState(false)
  const [helping, setHelping] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [shown, setShown] = useState<Exercise | null>(null)
  const startedAt = draft?.workout.startedAt ?? 0
  // Repasar todo el historial en cada tecla se nota en móviles lentos: una vez por ejercicio basta.
  const pastOf = useMemo(() => {
    const known = new Map<string, Pick<ExerciseCardProps, 'last' | 'easy' | 'daysOff' | 'note'>>()
    return (id: string) => {
      const past = known.get(id) ?? { last: lastSession(id, history ?? []), easy: wasEasy(id, history ?? []), daysOff: daysOff(id, history ?? [], startedAt), note: lastNote(id, history ?? []) }
      known.set(id, past)
      return past
    }
  }, [history, startedAt])
  useWakeLock()

  if (!draft) return <Navigate to="/entrenar" replace />
  if (!history) return null
  const { workout, rest } = draft
  const labels = supersetLabels(workout.exercises)
  const sets = workout.exercises.flatMap((e) => e.sets)
  const allDone = workout.exercises.length > 0 && !nextEntry(workout, 0)

  function addExercises(ids: string[]) {
    const entries = ids.map((id) => {
      // Se repite lo de la última vez: mismo descanso y número de series.
      const last = history?.flatMap((w) => w.exercises).find((e) => e.exerciseId === id)
      const setCount = last?.sets.filter((s) => !s.warmup).length || defaultSets(id)
      return newEntry(id, last?.restSeconds ?? DEFAULT_REST[profile.goal], setCount)
    })
    editWorkout((w) => ({ ...w, exercises: [...w.exercises, ...entries] }))
  }

  function toggleSet(entryId: string, setId: string, values: Partial<WorkoutSet>) {
    const updated = patchSet(workout, entryId, setId, values)
    editWorkout(() => updated)
    if (!values.done) return
    vibrate(30)

    const { exerciseId } = updated.exercises.find((e) => e.id === entryId)!
    // El de peso total se ve al terminar: a mitad de entreno no dice nada.
    const records = findRecords(updated, history ?? [], exerciseId).filter((r) => r.setId === setId && r.kind !== 'volumen')
    if (records.length > 0) {
      vibrate([80, 60, 80, 60, 200])
      showBanner({
        icon: 'record',
        title: 'Nuevo récord',
        text: mainRecords(records).map((r) => recordText(r, profile.units)).join(''),
      })
    }

    const index = updated.exercises.findIndex((e) => e.id === entryId)
    const entry = updated.exercises[index]!
    const following = updated.exercises[index + 1]
    const next = nextEntry(updated, index)
    // Al completar un ejercicio su tarjeta se pliega: sin esto, la pantalla se quedaría más abajo de lo que toca.
    // Si lo siguiente va justo debajo, se deja a la vista también el que se acaba de hacer, con su «Me ha sobrado».
    if (entry.sets.every((s) => s.done)) {
      const target = next && next !== following ? next : entry
      requestAnimationFrame(() => document.getElementById(target.id)?.scrollIntoView({ behavior: 'smooth' }))
    }
    // Hecha la última serie ya no hay para qué descansar.
    if (!next) return setRest(null)
    // En una superserie se pasa al siguiente ejercicio y solo se descansa tras el último.
    if (entry.linkedToNext && following) document.getElementById(following.id)?.scrollIntoView({ behavior: 'smooth' })
    else startRest(entry.restSeconds, next.exerciseId)
  }

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-bg pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex min-h-16 max-w-lg items-center gap-2 px-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Minimizar entreno"
            className="grid size-11 place-items-center rounded-full"
          >
            <ChevronDown size={26} aria-hidden />
          </button>
          <h1 className="flex-1">
            <span className="block text-[min(0.875rem,4.4vw)] whitespace-nowrap text-muted">
              {sets.length ? `${sets.filter((s) => s.done).length} de ${sets.length} series` : 'Entreno en curso'}
            </span>
            <Elapsed draft={draft} />
          </h1>
          {/* Mientras quedan series, lo que toca es marcarlas: el verde se reserva para ellas. */}
          <Button variant={allDone ? 'primary' : 'secondary'} onClick={() => setFinishing(true)} className="min-h-11! w-auto! px-3! text-[min(1rem,5vw)]">
            Terminar
          </Button>
        </div>
      </header>

      <main className="enter mx-auto w-full max-w-lg space-y-3 px-3 pt-4 pb-48">
        {workout.exercises.length === 0 && (
          <EmptyState icon={Dumbbell} title="Elige tu primer ejercicio">
            La próxima vez, la app te recordará lo que hiciste hoy.
          </EmptyState>
        )}
        {/* Hasta acabar un ejercicio: quitarlo antes movería los botones bajo el dedo. */}
        {sets.length > 0 && history.length === 0 && !workout.exercises.some((e) => e.sets.every((s) => s.done)) && (
          <p className="rounded-2xl bg-surface p-4 text-pretty">
            Elige un peso que controles bien. Al acabar cada serie, apúntala y toca «Hecha».
          </p>
        )}
        {workout.exercises.map((entry, i) => (
          <ExerciseCard
            key={entry.id}
            entry={entry}
            superset={labels[i] ?? null}
            light={workout.light}
            hasNext={i < workout.exercises.length - 1}
            canMoveUp={moveEntry(workout, entry.id, -1) !== workout}
            canMoveDown={moveEntry(workout, entry.id, 1) !== workout}
            {...pastOf(entry.exerciseId)}
            onShowExercise={() => setShown(getExercise(entry.exerciseId))}
            onToggleSet={(setId, values) => toggleSet(entry.id, setId, values)}
          />
        ))}
        {allDone && (
          <Button className="min-h-16! text-xl" onClick={() => setFinishing(true)}>
            Terminar entreno
          </Button>
        )}
        <Button variant={workout.exercises.length ? 'secondary' : 'primary'} onClick={() => setPicking(true)}>
          <Plus size={20} aria-hidden />
          Añadir ejercicios
        </Button>
        <Button variant="ghost" className="text-muted!" onClick={() => setHelping(true)}>
          <CircleQuestionMark size={20} aria-hidden />
          Cómo funciona
        </Button>
      </main>

      {rest && (
        <div className="fixed inset-x-0 bottom-0 z-10 bg-surface pb-[env(safe-area-inset-bottom)]">
          <RestBar rest={rest} next={rest.next && nextSetText(workout, rest.next)} />
        </div>
      )}

      <ExercisePicker open={picking} onClose={() => setPicking(false)} onAdd={addExercises} />
      <ExerciseSheet exercise={shown} onClose={() => setShown(null)} />
      <Sheet open={helping} title="Durante el entreno" onClose={() => setHelping(false)}>
        {helping && (
          <Suspense fallback={null}>
            <HelpTopic id="entreno" />
          </Suspense>
        )}
      </Sheet>
      <FinishSheet open={finishing} draft={draft} onClose={() => setFinishing(false)} />
    </>
  )
}

const Elapsed = ({ draft }: { draft: Draft }) => (
  <span role="timer" className="block font-mono text-xl leading-tight font-bold">
    {clock(workedTime(draft, useNow()) / 1000)}
  </span>
)

/** El máximo estimado es un cálculo, no algo que se haya levantado: como aviso, basta con decir que es la mejor marca. */
const recordText = (record: PersonalRecord, units: 'kg' | 'lb') =>
  record.kind === '1rm' ? 'Tu mejor marca en este ejercicio' : `${recordLabel(record.kind, record.exerciseId)}: ${formatRecord(record, units, record.exerciseId)}`

/** Por ejemplo, «serie 2 de Sentadilla con barra». */
function nextSetText({ exercises }: Workout, exerciseId: string) {
  const sets = exercises.find((e) => e.exerciseId === exerciseId && e.sets.some((s) => !s.done))?.sets
  if (!sets) return null
  const index = sets.findIndex((s) => !s.done)
  const set = sets[index]!.warmup ? 'calentamiento' : `serie ${sets.slice(0, index + 1).filter((s) => !s.warmup).length}`
  return `${set} de ${getExercise(exerciseId).name}`
}

/** Ejercicio que toca tras el descanso: el mismo (o su superserie) si le quedan series; si no, otro posterior. */
function nextEntry(workout: Workout, index: number) {
  const { exercises } = workout
  let start = index
  while (exercises[start - 1]?.linkedToNext) start--
  const pending = (e: Workout['exercises'][number]) => e.sets.some((s) => !s.done)
  return exercises.slice(start).find(pending) ?? exercises.find(pending)
}
