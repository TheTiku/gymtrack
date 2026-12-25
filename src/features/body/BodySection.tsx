import { useState } from 'react'
import { ChevronRight, Plus, Ruler } from 'lucide-react'
import { useAccount } from '@/app/account'
import { useRange } from '@/features/progress/range'
import type { Units } from '@/features/profile/profile'
import { DAY_PROBLEM, dayKey, FIRST_DAY, isPastDay, shortDate } from '@/lib/time'
import { formatNumber, fromKg, toKg } from '@/lib/units'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { LineChart } from '@/ui/LineChart'
import { Notice } from '@/ui/Notice'
import { NumberInput } from '@/ui/NumberInput'
import { EmptyState } from '@/ui/Page'
import { Sheet } from '@/ui/Sheet'
import {
  BODY_METRICS,
  bodyProblem,
  dateOf,
  deleteBodyEntry,
  formatBody,
  METRIC_IDS,
  saveBodyEntry,
  seriesOf,
  useBodyEntries,
  weightTrend,
  type BodyEntry,
  type BodyMetric,
  type BodyValues,
} from './model'
import { PhotosSection } from './PhotosSection'

const FIRST_ENTRIES = 10

export function BodySection() {
  const { owner, profile } = useAccount()
  const { units } = profile
  const entries = useBodyEntries(owner)
  const [chosen, setChosen] = useState<BodyMetric | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const { inRange, control } = useRange(entries?.length ? dateOf(entries.at(-1)!.date) : undefined)
  if (!entries) return null

  const metrics = METRIC_IDS.filter((m) => entries.some((e) => e.values[m]))
  const metric = chosen && metrics.includes(chosen) ? chosen : (metrics[0] ?? 'peso')
  const show = (value: number) => (metric === 'peso' ? fromKg(value, units) : value)
  const points = seriesOf(entries, metric).filter(inRange).map((p) => ({ ...p, value: show(p.value) }))

  return (
    <div className="space-y-6">
      <Button onClick={() => setEditing(dayKey(Date.now()))}>
        <Plus size={20} aria-hidden />
        Apuntar peso o medidas
      </Button>

      {entries.length === 0 ? (
        <EmptyState icon={Ruler} title="Sin medidas todavía">
          Pésate una vez a la semana, siempre a la misma hora, y verás aquí cómo cambias.
        </EmptyState>
      ) : (
        <>
          {entries.length === 1 ? (
            <p className="text-pretty text-muted">Apúntalo otro día y verás aquí cómo cambia.</p>
          ) : (
            <section className="space-y-3">
              {control}
              {metrics.length > 1 && (
                <div className="-mr-5 flex gap-2 overflow-x-auto pr-5 [scrollbar-width:none]" role="group" aria-label="Medida">
                  {metrics.map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={m === metric}
                      onClick={() => setChosen(m)}
                      className={`min-h-11 shrink-0 rounded-full px-4 font-medium ${m === metric ? 'bg-accent text-on-accent' : 'bg-raised'}`}
                    >
                      {BODY_METRICS[m]}
                    </button>
                  ))}
                </div>
              )}
              <div className="rounded-2xl bg-surface p-4">
                <h2 className="mb-3 font-semibold">{metric === 'peso' ? 'Peso corporal' : BODY_METRICS[metric]}</h2>
                {points.length > 0 ? (
                  <LineChart
                    label={BODY_METRICS[metric]}
                    points={points}
                    format={(v) => `${formatNumber(Number(v.toFixed(1)))} ${metric === 'peso' ? units : 'cm'}`}
                  />
                ) : (
                  <p className="py-6 text-pretty text-muted">No hay datos en este periodo. Prueba con uno más largo.</p>
                )}
                {metric === 'peso' && <Trend entries={entries} units={units} />}
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-1 text-lg font-semibold">Registros</h2>
            <ul className="divide-y divide-line">
              {(showAll ? entries : entries.slice(0, FIRST_ENTRIES)).map((entry) => (
                <li key={entry.date}>
                  <button
                    type="button"
                    onClick={() => setEditing(entry.date)}
                    className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-muted">{shortDate(dateOf(entry.date))}</span>
                      <span className="block">
                        {METRIC_IDS.filter((m) => entry.values[m])
                          .map((m) => `${BODY_METRICS[m]} ${formatBody(m, entry.values[m]!, units)}`)
                          .join(', ')}
                      </span>
                    </span>
                    <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
                    <span className="sr-only">Editar</span>
                  </button>
                </li>
              ))}
            </ul>
            {!showAll && entries.length > FIRST_ENTRIES && (
              <Button variant="secondary" className="mt-3" onClick={() => setShowAll(true)}>
                Ver los {entries.length} registros
              </Button>
            )}
          </section>
        </>
      )}

      <PhotosSection />

      <Sheet open={editing !== null} title="Peso y medidas" onClose={() => setEditing(null)}>
        {editing && (
          <EntryForm
            key={editing}
            initialDate={editing}
            entries={entries}
            units={units}
            onSave={(entry) => void saveBodyEntry(owner, entry).then(() => setEditing(null))}
            onDelete={(date) => void deleteBodyEntry(owner, date).then(() => setEditing(null))}
          />
        )}
      </Sheet>
    </div>
  )
}

function Trend({ entries, units }: { entries: BodyEntry[]; units: Units }) {
  const trend = weightTrend(entries)
  if (!trend) return null
  const show = (kg: number) => `${formatNumber(Number(fromKg(kg, units).toFixed(1)))} ${units}`
  const change = trend.change === null ? null : Number(fromKg(trend.change, units).toFixed(1))
  return (
    <p className="mt-3 border-t border-line pt-3 text-sm text-pretty text-muted">
      Media de los últimos 7 días: <span className="font-semibold text-ink">{show(trend.average)}</span>
      {change === null
        ? '. Con más días verás si subes o bajas.'
        : change === 0
          ? ', igual que la semana anterior.'
          : `, ${formatNumber(Math.abs(change))} ${units} ${change > 0 ? 'más' : 'menos'} que la semana anterior.`}
    </p>
  )
}

interface FormProps {
  initialDate: string
  entries: BodyEntry[]
  units: Units
  onSave: (entry: BodyEntry) => void
  onDelete: (date: string) => void
}

/** Registro de un día. Si ya existía, parte de lo guardado. */
function EntryForm({ initialDate, entries, units, onSave, onDelete }: FormProps) {
  const [date, setDate] = useState(initialDate)
  const saved = entries.find((e) => e.date === date)
  // Solo lo escrito, y null lo borrado: así no se pierde al cambiar de día.
  const [edits, setEdits] = useState<Partial<Record<BodyMetric, number | null>>>({})
  const values = Object.fromEntries(Object.entries({ ...saved?.values, ...edits }).filter(([, v]) => v !== null)) as BodyValues
  const [confirming, setConfirming] = useState(false)
  // Se avisa al guardar: mientras se escribe "80", el 8 todavía no es un error.
  const [checked, setChecked] = useState(false)
  // Casi siempre se apunta solo el peso: las medidas salen a quien ya las usa o las pide.
  const [measuring, setMeasuring] = useState(() => entries.some((e) => METRIC_IDS.some((m) => m !== 'peso' && e.values[m])))
  const hasValues = Object.keys(values).length > 0
  const problem = !isPastDay(date) ? DAY_PROBLEM : bodyProblem(values, units)

  if (confirming)
    return (
      <div className="space-y-3">
        <p className="mb-5 text-pretty">¿Seguro? Se borrará el registro del {shortDate(dateOf(date))}.</p>
        <Button variant="danger" onClick={() => onDelete(date)}>
          Sí, borrar registro
        </Button>
        <Button variant="secondary" onClick={() => setConfirming(false)}>
          Cancelar
        </Button>
      </div>
    )

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        {METRIC_IDS.filter((m) => measuring || m === 'peso').map((metric) => {
          const unit = metric === 'peso' ? units : 'cm'
          const value = values[metric] ?? null
          return (
            <div key={metric} className={measuring ? '' : 'col-span-2'}>
              <p className="mb-1.5 text-sm font-medium" aria-hidden>
                {BODY_METRICS[metric]} ({unit})
              </p>
              <NumberInput
                label={`${BODY_METRICS[metric]} en ${unit}`}
                value={value !== null && metric === 'peso' ? fromKg(value, units) : value}
                placeholder={null}
                max={999}
                onChange={(next) => setEdits((now) => ({ ...now, [metric]: next ? (metric === 'peso' ? toKg(next, units) : next) : null }))}
              />
            </div>
          )
        })}
      </div>
      {measuring && <p className="text-sm text-muted">Rellena solo lo que hayas medido.</p>}
      <Field label="Día" type="date" min={FIRST_DAY} max={dayKey(Date.now())} value={date} onChange={(e) => setDate(e.target.value)} />
      {checked && problem && <Notice tone="error">{problem}</Notice>}
      <div className="space-y-3">
        <Button disabled={!hasValues} onClick={() => (problem ? setChecked(true) : onSave({ date, values }))}>
          Guardar
        </Button>
        {!measuring && (
          <Button variant="secondary" onClick={() => setMeasuring(true)}>
            <Ruler size={20} aria-hidden />
            Añadir medidas
          </Button>
        )}
        {saved && (
          <Button variant="ghost" className="text-danger!" onClick={() => setConfirming(true)}>
            Borrar registro
          </Button>
        )}
      </div>
    </div>
  )
}
