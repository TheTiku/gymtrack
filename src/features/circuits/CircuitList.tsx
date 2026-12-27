import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ExerciseThumb } from '@/features/exercises/ExerciseImage'
import { STRETCH_ROUTINES, stretchSteps } from '@/features/stretches/stretches'
import { CIRCUITS, minutesIn, minutesOf } from './circuits'

export const CircuitList = () => (
  <>
    <p className="mb-4 text-pretty text-muted">La app cuenta el tiempo y te dice qué hacer en cada momento.</p>
    <h2 className="mb-1 text-lg font-semibold">Circuitos</h2>
    <p className="mb-4 text-pretty text-muted">Entrenos cortos para hacer en casa.</p>
    <ul className="space-y-3">
      {CIRCUITS.map((c) => (
        <Card key={c.id} to={`/circuito/${c.id}`} image={c.exercises[0]!} name={c.name} text={`${minutesOf(c)} minutos. ${c.summary}`} />
      ))}
    </ul>
    <h2 className="mt-8 mb-1 text-lg font-semibold">Estiramientos</h2>
    <p className="mb-4 text-pretty text-muted">Para después de entrenar o cuando te notes con tensión.</p>
    <ul className="space-y-3">
      {STRETCH_ROUTINES.map((r) => (
        <Card key={r.id} to={`/estirar/${r.id}`} image={r.stretches[0]!} phase={2} name={r.name} text={`${minutesIn(stretchSteps(r))} minutos. ${r.summary}`} />
      ))}
    </ul>
  </>
)

const Card = ({ to, image, phase, name, text }: { to: string; image: string; phase?: 1 | 2; name: string; text: string }) => (
  <li>
    <Link to={to} className="flex min-h-20 items-center gap-4 rounded-2xl bg-surface px-4 py-3">
      <ExerciseThumb id={image} phase={phase} />
      <span className="min-w-0 flex-1">
        <span className="block text-[min(1.125rem,5.6vw)] leading-snug font-semibold text-balance break-words hyphens-auto">{name}</span>
        <span className="block text-[min(1rem,5.3vw)] text-pretty break-words text-muted">{text}</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
    </Link>
  </li>
)
