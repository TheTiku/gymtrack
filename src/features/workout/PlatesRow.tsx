import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { useAccount } from '@/app/account'
import { saveProfile } from '@/features/profile/profile'
import { formatNumber, fromKg, toKg } from '@/lib/units'
import { Select } from '@/ui/Select'
import { Sheet } from '@/ui/Sheet'
import { BARS, defaultBar, platesFor, type Loading } from './plates'

const listed = (side: number[]) => side.map(formatNumber).join(' + ')

/** Qué discos poner en cada lado de la barra para la serie que toca. */
export function PlatesRow({ exerciseId, weight }: { exerciseId: string; weight: number }) {
  const { owner, profile } = useAccount()
  const { units } = profile
  const [open, setOpen] = useState(false)
  const saved = profile.bars?.[exerciseId]
  // Tras cambiar de unidades, la barra guardada pasa a la más parecida.
  const bar = saved
    ? BARS[units].reduce((a, b) => (Math.abs(b - fromKg(saved, units)) < Math.abs(a - fromKg(saved, units)) ? b : a))
    : defaultBar(exerciseId, units)
  const total = fromKg(weight, units)
  const loading = platesFor(total, bar, units)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-lg px-1 text-left text-sm"
      >
        <span className="flex-1">
          <span className="text-muted">Discos por lado: </span>
          <span className="font-mono font-semibold">
            {!loading ? 'ninguno' : loading.side.length ? listed(loading.side) : 'solo la barra'}
          </span>
          {loading && loading.missing > 0 && (
            <span className="text-muted">
              {' '}
              (faltan {formatNumber(loading.missing)} {units})
            </span>
          )}
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />
      </button>

      <Sheet open={open} title={`Discos para ${formatNumber(total)} ${units}`} onClose={() => setOpen(false)}>
        <div className="space-y-5">
          <Bar loading={loading} />
          <p className="text-center text-pretty">
            {!loading
              ? `Es menos de lo que pesa la barra (${bar} ${units}).`
              : loading.side.length
                ? `En cada lado: ${listed(loading.side)} ${units}`
                : 'Solo la barra, sin discos.'}
            {loading && loading.missing > 0 && (
              <span className="mt-1 block text-sm text-muted">
                Faltan {formatNumber(loading.missing)} {units}: no hay discos tan pequeños.
              </span>
            )}
          </p>
          <div className="flex items-center justify-between gap-4">
            <span className="font-medium">La barra pesa</span>
            <Select
              label="Peso de la barra"
              value={bar}
              className="w-[8rem]"
              onChange={(e) =>
                void saveProfile(owner, { bars: { ...profile.bars, [exerciseId]: toKg(Number(e.target.value), units) } })
              }
            >
              {BARS[units].map((b) => (
                <option key={b} value={b}>
                  {b} {units}
                </option>
              ))}
            </Select>
          </div>
          <p className="text-sm text-muted">Se recuerda para este ejercicio.</p>
        </div>
      </Sheet>
    </>
  )
}

/** Un lado de la barra: el disco más grande, por dentro. */
const Bar = ({ loading }: { loading: Loading | null }) => {
  const side = loading?.side ?? []
  const biggest = side[0] ?? 1
  return (
    <div className="flex h-28 items-center justify-center" aria-hidden>
      <span className="h-2.5 w-12 rounded-l-full bg-muted" />
      <span className="h-8 w-2 rounded-sm bg-muted" />
      {side.map((plate, i) => (
        <span
          key={i}
          className="ml-0.5 grid w-7 place-items-center rounded-md bg-accent font-mono text-[0.625rem] font-bold text-on-accent"
          style={{ height: `${40 + 60 * Math.sqrt(plate / biggest)}%` }}
        >
          {formatNumber(plate)}
        </span>
      ))}
      <span className="h-2.5 w-10 rounded-r-full bg-muted" />
    </div>
  )
}
