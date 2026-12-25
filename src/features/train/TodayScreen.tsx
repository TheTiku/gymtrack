import { useMemo, useState } from 'react'
import { Play, RefreshCw, Timer } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { MUSCLES } from '@/features/exercises/catalog'
import { BodyMap } from '@/features/exercises/BodyMap'
import { PLACE_EQUIPMENT, type Place } from '@/features/onboarding/answers'
import { DayPreview } from '@/features/routines/DayPreview'
import { newDay, useRoutines, type SavedRoutine } from '@/features/routines/model'
import { usualLevel, usualPlace } from '@/features/routines/usual'
import { workoutFromDay } from '@/features/workout/edits'
import { useWorkouts, type Workout } from '@/features/workout/model'
import { startWorkout, useDraft } from '@/features/workout/session'
import { StartButton } from '@/features/workout/StartButton'
import { Button } from '@/ui/Button'
import { BackButton } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'
import { fatigueOf, tiredMuscles } from './recovery'
import { workoutForToday } from './today'

/** Entreno suelto según el tiempo, el sitio y los músculos que ya han descansado. */
export default function TodayScreen() {
  const { owner } = useAccount()
  const workouts = useWorkouts(owner)
  const routines = useRoutines(owner)
  if (!workouts || !routines) return null
  return <Today workouts={workouts} routines={routines} />
}

function Today({ workouts, routines }: { workouts: Workout[]; routines: SavedRoutine[] }) {
  const { profile } = useAccount()
  const navigate = useNavigate()
  const draft = useDraft()
  const [minutes, setMinutes] = useState('45')
  const [place, setPlace] = useState<Place>(() => usualPlace(routines))
  const [turn, setTurn] = useState(0)

  const fatigue = useMemo(() => fatigueOf(workouts), [workouts])
  const tired = tiredMuscles(fatigue).map((m) => MUSCLES[m].toLowerCase())
  const level = usualLevel(profile.expert, workouts.length)
  const day = useMemo(
    () =>
      newDay(
        `Entreno de ${minutes} minutos`,
        workoutForToday({ minutes: Number(minutes), goal: profile.goal, level, equipment: PLACE_EQUIPMENT[place], fatigue, turn }),
      ),
    [minutes, profile.goal, level, place, fatigue, turn],
  )

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to="/entrenar" />
      <h1 className="mt-1 mb-5 text-2xl font-bold tracking-tight">Un entreno para hoy</h1>

      {tired.length > 0 && (
        <section className="mb-6 rounded-2xl bg-surface p-5">
          <h2 className="text-lg font-semibold">Hoy descansan</h2>
          <p className="mt-0.5 text-pretty text-muted">{sentence(tired)}. Los entrenaste hace poco.</p>
          <BodyMap className="mt-4 h-52" levels={fatigue} label={`Músculos cansados: ${tired.join(', ')}`} />
        </section>
      )}

      <div className="mb-6 space-y-5">
        <Segmented
          label="¿Cuántos minutos tienes?"
          value={minutes}
          onChange={setMinutes}
          options={['20', '30', '45', '60'].map((m) => ({ value: m, label: m }))}
        />
        <Segmented
          label="¿Dónde?"
          value={place}
          onChange={setPlace}
          options={[
            { value: 'gimnasio', label: 'Gimnasio' },
            { value: 'casa', label: 'Con mancuernas' },
            { value: 'nada', label: 'Sin material' },
          ]}
        />
      </div>

      {day.exercises.length === 0 ? (
        <section className="rounded-2xl bg-surface p-5">
          <h2 className="text-lg font-semibold">Hoy toca descansar</h2>
          <p className="mt-1 mb-4 text-pretty text-muted">Casi todo tu cuerpo ha trabajado hace poco. Si te apetece moverte, haz un circuito suave.</p>
          <Link to="/circuito/suave" className="flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-raised font-semibold">
            <Timer size={20} aria-hidden />
            Ver el circuito suave
          </Link>
        </section>
      ) : (
        <div className="space-y-3">
          {draft ? (
            <>
              <p className="text-pretty text-muted">Tienes un entreno a medias. Termínalo para poder empezar este.</p>
              <StartButton />
            </>
          ) : (
            <Button
              className="min-h-16! text-xl"
              onClick={() => {
                const { routineId: _, dayId: __, ...workout } = workoutFromDay('', day, Date.now())
                startWorkout(workout)
                navigate('/entreno')
              }}
            >
              <Play size={22} fill="currentColor" aria-hidden />
              Empezar
            </Button>
          )}
          <DayPreview
            day={day}
            action={
              <Button variant="secondary" onClick={() => setTurn(turn + 1)}>
                <RefreshCw size={20} aria-hidden />
                Proponer otros ejercicios
              </Button>
            }
          />
        </div>
      )}
    </main>
  )
}

const sentence = (words: string[]) => {
  const text = words.length > 1 ? `${words.slice(0, -1).join(', ')} y ${words.at(-1)}` : words[0]!
  return text.charAt(0).toUpperCase() + text.slice(1)
}
