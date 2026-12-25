import { useState } from 'react'
import { BellRing } from 'lucide-react'
import { canAskNotifications } from '@/lib/notify'
import { clock, useNow } from '@/lib/time'
import { adjustRest, setRest, type Rest } from './session'

const button = 'min-h-12 rounded-xl px-3 font-semibold active:scale-95 transition'

/** `next`: la serie que toca después, para no tener que buscarla en la pantalla. */
export function RestBar({ rest, next }: { rest: Rest; next: string | null }) {
  const now = useNow(250)
  const left = Math.max(0, rest.endsAt - now)
  const [canAsk, setCanAsk] = useState(canAskNotifications)

  return (
    <div className="border-t border-line bg-surface">
      <div className="h-1 bg-raised">
        <div
          className="h-full origin-left bg-accent transition-transform duration-300 ease-linear"
          style={{ transform: `scaleX(${Math.min(1, left / (rest.seconds * 1000))})` }}
        />
      </div>
      {next && <p className="mx-auto max-w-lg px-4 pt-2.5 font-medium text-pretty break-words">Después: {next}</p>}
      <div className="mx-auto flex max-w-lg flex-wrap items-center gap-2 px-4 py-2.5">
        <div className="flex-1">
          <p className="text-sm text-muted">Descanso</p>
          <p role="timer" className="font-mono text-2xl leading-tight font-bold">
            {clock(Math.ceil(left / 1000))}
          </p>
        </div>
        <button type="button" aria-label="Quitar 15 segundos" onClick={() => adjustRest(-15)} className={`${button} bg-raised whitespace-nowrap`}>
          −15 s
        </button>
        <button type="button" aria-label="Añadir 15 segundos" onClick={() => adjustRest(15)} className={`${button} bg-raised whitespace-nowrap`}>
          +15 s
        </button>
        <button type="button" onClick={() => setRest(null)} className={`${button} bg-accent text-on-accent`}>
          Saltar
        </button>
      </div>
      {canAsk && (
        <button
          type="button"
          onClick={() => void Notification.requestPermission().then(() => setCanAsk(canAskNotifications()))}
          className="mx-auto flex min-h-11 w-full max-w-lg items-center gap-2.5 border-t border-line px-4 text-left text-sm font-medium"
        >
          <BellRing size={18} className="text-accent-ink" aria-hidden />
          Avísame al terminar aunque use otra app
        </button>
      )}
    </div>
  )
}
