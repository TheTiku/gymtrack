import { Award, PersonStanding, Share2, Trophy } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { CIRCUITS, minutesIn } from '@/features/circuits/circuits'
import { getExercise, MEASURE, measureOf } from '@/features/exercises/catalog'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { stretchAfter, stretchSteps } from '@/features/stretches/stretches'
import { supersetLabels } from '@/features/workout/edits'
import { previousLike, useWorkouts, workingSets, workoutTotals } from '@/features/workout/model'
import { describeSets, SetSummary } from '@/features/workout/SetSummary'
import { mainRecords, findRecords, formatRecord, recordLabel } from '@/features/workout/records'
import { reachedWith } from '@/features/progress/achievements'
import { useGoals } from '@/features/progress/goals'
import { useRoutines } from '@/features/routines/model'
import { programStatus } from '@/features/routines/program'
import type { Units } from '@/features/profile/profile'
import { duration, shortDate } from '@/lib/time'
import { formatVolume, formatWeight } from '@/lib/units'
import { showBanner } from '@/ui/Banner'
import { Button } from '@/ui/Button'
import { BackButton } from '@/ui/Page'
import { WorkoutActions } from './WorkoutActions'

/** Detalle de un entreno; también es el resumen que se ve al terminarlo. */
export function WorkoutDetailScreen() {
  const { owner, profile } = useAccount()
  const { units, expert = false } = profile
  const { id } = useParams()
  const justFinished = Boolean((useLocation().state as { justFinished?: boolean } | null)?.justFinished)
  const navigate = useNavigate()
  const workouts = useWorkouts(owner)
  const goals = useGoals(owner)
  const routines = useRoutines(owner)
  if (!workouts) return null
  const workout = workouts.find((w) => w.id === id)
  if (!workout) return <Navigate to="/progreso" replace />

  const records = mainRecords(findRecords(workout, workouts.filter((w) => w.startedAt < workout.startedAt)))
  const reached = justFinished && goals ? reachedWith(workout.id, workouts, goals, units) : []
  const routine = routines?.find((r) => r.id === workout.routineId)
  if (justFinished && routine?.program) {
    const { week, done, finished } = programStatus(routine.program, routine.id, workouts)
    if (finished) reached.unshift('Has completado el programa de 8 semanas')
    else if (done === 0 && week > 1) reached.unshift(`Semana ${week - 1} de 8 completada`)
  }
  const totals = workoutTotals(workout)
  const previous = previousLike(workout, workouts)
  const stats: [string, string][] = [
    ['Duración', duration(totals.ms)],
    ...(workout.circuitId ? [] : [['Series', String(totals.sets)] as [string, string]]),
    // Con solo cardio o ejercicios sin peso no hay nada que sumar.
    ...(totals.volume > 0 ? [['Peso total', formatVolume(totals.volume, units)] as [string, string]] : []),
  ]
  const stretch = stretchAfter(CIRCUITS.find((c) => c.id === workout.circuitId)?.exercises ?? workout.exercises.map((e) => e.exerciseId))
  const labels = supersetLabels(workout.exercises)
  const date = new Date(workout.startedAt).toLocaleString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to="/progreso" />
      {justFinished && <p className="mt-2 font-semibold text-accent-ink">Entreno guardado. Buen trabajo.</p>}
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-balance">{workout.name}</h1>
      <p className="mt-1 text-muted first-letter:uppercase">{date}</p>

      <dl className="mt-5 grid auto-cols-fr grid-flow-col divide-x divide-line rounded-2xl bg-surface py-4 text-center">
        {stats.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse px-1">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-mono font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      {previous && totals.volume > 0 && workoutTotals(previous).volume > 0 && (
        <Link to={`/historial/${previous.id}`} className="flex min-h-11 items-center justify-center text-center text-sm text-pretty">
          <span>
            {volumeChange(totals.volume - workoutTotals(previous).volume, units)}{' '}
            <span className="font-semibold underline underline-offset-4">el {shortDate(previous.startedAt)}</span>
          </span>
        </Link>
      )}

      {reached.length > 0 && (
        <ul className="mt-4 space-y-2.5 rounded-2xl bg-surface p-4 font-medium">
          {reached.map((text) => (
            <li key={text} className="flex items-center gap-3">
              <Award size={22} className="shrink-0 text-accent-ink" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      )}

      {records.length > 0 && (
        <section className="mt-4 rounded-2xl bg-accent p-4 text-on-accent">
          <h2 className="flex items-center gap-2 font-bold">
            <Trophy size={20} aria-hidden />
            {records.length === 1 ? '1 récord personal' : `${records.length} récords personales`}
          </h2>
          <ul className="mt-2 space-y-1.5 text-sm">
            {records.map((r) => (
              <li key={`${r.exerciseId}-${r.kind}`} className="flex justify-between gap-4">
                <span>
                  {getExercise(r.exerciseId).name}: {recordLabel(r.kind, r.exerciseId).toLowerCase()}
                </span>
                <span className="shrink-0 font-mono font-bold">
                  {formatRecord(r, units, r.exerciseId)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {justFinished && (
        <Button className="mt-4 min-h-14! text-lg" onClick={() => navigate('/')}>
          Ir a Inicio
        </Button>
      )}
      {justFinished && (
        <Button variant="secondary" className="mt-3" onClick={() => navigate(`/estirar/${stretch.id}`)}>
          <PersonStanding size={20} aria-hidden />
          Estirar {minutesIn(stretchSteps(stretch))} minutos
        </Button>
      )}

      <Button
        variant="secondary"
        className="mt-3"
        onClick={() =>
          void import('./shareImage')
            .then(({ shareImage }) =>
              shareImage({
                title: workout.name,
                date: date.charAt(0).toUpperCase() + date.slice(1).replace(/, [^,]*$/, ''),
                stats,
                lines: workout.exercises.map((e) => [getExercise(e.exerciseId).name, describeSets(workingSets(e), units, e.exerciseId)]),
                ...(records.length > 0 && { highlight: records.length === 1 ? '1 récord personal' : `${records.length} récords personales` }),
              }, 'entreno-gymtrack.png'),
            )
            .catch(() => showBanner({ icon: 'rest', title: 'No se ha podido crear la imagen', text: 'Vuelve a intentarlo.' }))
        }
      >
        <Share2 size={20} aria-hidden />
        Compartir
      </Button>

      <div className="mt-6 space-y-6">
        {workout.exercises.map((entry, i) => {
          const exercise = getExercise(entry.exerciseId)
          const working = workingSets(entry)
          const warmups = entry.sets.length - working.length
          let number = 0
          return (
            <section key={entry.id}>
              <header className="flex items-center gap-3">
                <ExerciseThumb id={exercise.id} className="size-12" />
                <div>
                  {labels[i] && <p className="text-sm font-semibold text-accent-ink">Superserie {labels[i]}</p>}
                  <h2 className="font-semibold">{exercise.name}</h2>
                  {!expert && (
                    <p className="text-muted">
                      <SetSummary sets={working} units={units} id={entry.exerciseId} />
                      {warmups > 0 && `${working.length ? ' y ' : ''}${warmups} de calentamiento`}
                    </p>
                  )}
                </div>
              </header>
              {expert && <ol className="mt-2 divide-y divide-line">
                {entry.sets.map((set) => (
                  <li key={set.id} className="flex min-h-10 items-center gap-4">
                    <span className="w-28 text-sm text-muted">{set.warmup ? 'Calentamiento' : `Serie ${++number}`}</span>
                    <span className="flex-1 font-mono font-semibold">
                      {set.weight ? `${formatWeight(set.weight, units)} × ${set.reps}` : `${set.reps} ${MEASURE[measureOf(entry.exerciseId)].short}`}
                    </span>
                    {set.rpe !== null && (
                      <span className="font-mono text-sm text-muted">RPE {String(set.rpe).replace('.', ',')}</span>
                    )}
                  </li>
                ))}
              </ol>}
              {entry.notes && <p className="mt-2 rounded-xl bg-surface px-4 py-3 text-sm break-words whitespace-pre-wrap">{entry.notes}</p>}
            </section>
          )
        })}
      </div>
      <WorkoutActions workout={workout} />
    </main>
  )
}

function volumeChange(kg: number, units: Units) {
  if (Math.abs(kg) < 1) return 'El mismo peso total que'
  return `${formatVolume(Math.abs(kg), units)} ${kg > 0 ? 'más' : 'menos'} en total que`
}
