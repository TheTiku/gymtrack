import { useDeferredValue, useMemo, useState, type ReactNode } from 'react'
import { Search } from 'lucide-react'
import { useAccount } from '@/app/account'
import { mostUsed, useWorkouts } from '@/features/workout/model'
import { Select } from '@/ui/Select'
import { EQUIPMENT, filterExercises, MUSCLES, type Equipment, type Exercise, type Muscle } from './catalog'
import { ExerciseThumb } from './ExerciseImage'

const FAVORITES = 5
/** Los que caben en la pantalla con margen: el resto se dibuja justo después. */
const FIRST_ROWS = 15

interface Props {
  onPick: (exercise: Exercise) => void
  /** Solo en modo selección: si el ejercicio está elegido. */
  isSelected?: (id: string) => boolean
  trailing: (exercise: Exercise) => ReactNode
  /** Músculo con el que empieza filtrada. */
  initialMuscle?: Muscle
}

/** Biblioteca con búsqueda y filtros; se usa para consultar y para elegir. */
export function ExerciseList({ onPick, isSelected, trailing, initialMuscle }: Props) {
  const workouts = useWorkouts(useAccount().owner)
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState<Muscle | ''>(initialMuscle ?? '')
  const [equipment, setEquipment] = useState<Equipment | ''>('')
  const found = filterExercises({ query, muscle, equipment })

  // Al buscar por nombre sobran: ya sale lo que se busca.
  const used = useMemo(() => mostUsed(workouts ?? []), [workouts])
  const favorites = query.trim() ? [] : used.flatMap((id) => found.find((e) => e.id === id) ?? []).slice(0, FAVORITES)

  const row = (exercise: Exercise) => (
    <li key={exercise.id} className="[contain-intrinsic-size:auto_4.5rem] [content-visibility:auto]">
      <button
        type="button"
        aria-pressed={isSelected?.(exercise.id)}
        onClick={() => onPick(exercise)}
        className="flex min-h-18 w-full items-center gap-3.5 py-2 text-left"
      >
        <ExerciseThumb id={exercise.id} />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{exercise.name}</span>
          <span className="block text-sm text-muted">
            {MUSCLES[exercise.primary]}, {EQUIPMENT[exercise.equipment].toLowerCase()}
          </span>
        </span>
        {trailing(exercise)}
      </button>
    </li>
  )

  return (
    <div>
      <div className="relative">
        <Search size={20} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          aria-label="Buscar ejercicio"
          placeholder="Buscar ejercicio"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-h-12 w-full rounded-xl border border-control bg-surface pr-4 pl-11 text-base placeholder:text-muted"
        />
      </div>
      <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(7.25rem,1fr))] gap-2">
        <Select label="Filtrar por músculo" value={muscle} onChange={(e) => setMuscle(e.target.value as Muscle | '')}>
          <option value="">Músculo</option>
          {Object.entries(MUSCLES).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          label="Filtrar por equipamiento"
          value={equipment}
          onChange={(e) => setEquipment(e.target.value as Equipment | '')}
        >
          <option value="">Material</option>
          {Object.entries(EQUIPMENT).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </Select>
      </div>

      <p role="status" className="mt-4 mb-1 text-sm text-muted">
        {found.length === 0
          ? 'Ningún ejercicio coincide. Prueba con otra palabra o quita algún filtro.'
          : `${found.length} ${found.length === 1 ? 'ejercicio' : 'ejercicios'}`}
      </p>
      {/* Hasta leer el historial no se sabe cuáles van arriba: dibujarla antes sería hacerlo dos veces, y con un salto. */}
      {workouts && favorites.length > 0 && (
        <>
          <h3 className="mt-3 text-sm font-semibold">Los que más haces</h3>
          <ul className="divide-y divide-line">{favorites.map(row)}</ul>
          <h3 className="mt-5 text-sm font-semibold">Todos</h3>
        </>
      )}
      {workouts && <Rows exercises={found} row={row} />}
    </div>
  )
}

/** La lista completa son unas 200 filas: primero las que se ven y, sin bloquear la pantalla, las demás. */
function Rows({ exercises, row }: { exercises: Exercise[]; row: (exercise: Exercise) => ReactNode }) {
  const shown = useDeferredValue(exercises.length, FIRST_ROWS)
  return <ul className="divide-y divide-line">{exercises.slice(0, Math.max(shown, FIRST_ROWS)).map(row)}</ul>
}
