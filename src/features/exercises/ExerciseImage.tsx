import { exerciseImage } from './catalog'

/** Las ilustraciones son líneas negras sobre blanco: se muestran siempre sobre blanco. */
export const ExerciseThumb = ({ id, className = 'size-14' }: { id: string; className?: string }) => (
  <span className={`block shrink-0 overflow-hidden rounded-xl bg-white p-1 ${className}`}>
    <img src={exerciseImage(id)} alt="" loading="lazy" decoding="async" className="size-full object-contain" />
  </span>
)

export const ExerciseFigures = ({ id, name }: { id: string; name: string }) => (
  <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-3">
    {([1, 2] as const).map((phase) => (
      <img
        key={phase}
        src={exerciseImage(id, phase)}
        alt={`${name}, posición ${phase === 1 ? 'inicial' : 'final'}`}
        className="h-44 w-full object-contain"
      />
    ))}
  </div>
)
