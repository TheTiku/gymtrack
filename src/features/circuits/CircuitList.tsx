import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { CIRCUITS, minutesOf } from './circuits'

export const CircuitList = () => (
  <>
    <p className="mb-4 text-pretty text-muted">Entrenos cortos para hacer en casa. La app cuenta el tiempo y te dice qué toca.</p>
    <ul className="space-y-3">
      {CIRCUITS.map((c) => (
        <li key={c.id}>
          <Link to={`/circuito/${c.id}`} className="flex min-h-20 items-center gap-4 rounded-2xl bg-surface px-4 py-3">
            <ExerciseThumb id={c.exercises[0]!} />
            <span className="min-w-0 flex-1">
              <span className="block text-lg leading-snug font-semibold text-balance break-words hyphens-auto">{c.name}</span>
              <span className="block text-pretty break-words text-muted">
                {minutesOf(c)} minutos. {c.summary}
              </span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  </>
)
