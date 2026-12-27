import { exerciseImage } from './catalog'

/** Las ilustraciones son líneas negras sobre blanco: se muestran siempre sobre blanco. Con la letra muy grande no crece, para dejar sitio al nombre. */
export const ExerciseThumb = ({ id, phase, className = 'size-14' }: { id: string; phase?: 1 | 2; className?: string }) => (
  <span className={`block max-h-[17vw] max-w-[17vw] shrink-0 overflow-hidden rounded-xl bg-white p-1 ${className}`}>
    <img src={exerciseImage(id, phase)} alt="" loading="lazy" decoding="async" className="size-full object-contain" />
  </span>
)

/** Con `shrink` se encoge en pantallas bajas, para que quepa todo sin desplazarse. */
export const ExerciseFigures = ({ id, name, shrink = false }: { id: string; name: string; shrink?: boolean }) => (
  <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-3">
    {([1, 2] as const).map((phase) => (
      <img
        key={phase}
        src={exerciseImage(id, phase)}
        alt={`${name}, posición ${phase === 1 ? 'inicial' : 'final'}`}
        className={`h-44 w-full object-contain ${shrink ? '[@media(max-height:700px)]:h-28' : ''}`}
      />
    ))}
  </div>
)
