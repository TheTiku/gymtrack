import { useRef, useState, type ChangeEvent } from 'react'
import { Download, FileSpreadsheet, Upload } from 'lucide-react'
import { useAccount } from '@/app/account'
import { importRecords, type Collection } from '@/db/local'
import { useBodyEntries } from '@/features/body/model'
import { useWorkouts } from '@/features/workout/model'
import { dayKey } from '@/lib/time'
import { Button } from '@/ui/Button'
import { Notice } from '@/ui/Notice'
import { BackButton } from '@/ui/Page'
import { Sheet } from '@/ui/Sheet'
import { createBackup, ImportError, parseBackup } from './backup'
import { saveFile } from './saveFile'
import { bodyToCsv, importCsv, workoutsToCsv, type CsvResult } from './tables'

const COUNTED: [Collection, one: string, many: string][] = [
  ['workouts', 'entreno', 'entrenos'],
  ['routines', 'rutina', 'rutinas'],
  ['body_entries', 'día con peso o medidas', 'días con peso o medidas'],
  ['goals', 'meta', 'metas'],
  ['meal_plans', 'menú semanal', 'menús semanales'],
  ['food_logs', 'día de comidas', 'días de comidas'],
]
const MAX_BYTES = 50_000_000

type Pending = CsvResult & { isBackup: boolean }

export default function DataScreen() {
  const { owner } = useAccount()
  const workouts = useWorkouts(owner)
  const body = useBodyEntries(owner)
  const input = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Pending | null>(null)
  const [message, setMessage] = useState<{ tone: 'info' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  if (!workouts || !body) return null

  /** Enseña un mensaje si algo falla; nada queda a medias. */
  async function attempt(work: () => Promise<void>, failure: string) {
    setMessage(null)
    setBusy(true)
    try {
      await work()
    } catch (error) {
      if (!(error instanceof ImportError)) console.warn(error)
      setMessage({ tone: 'error', text: error instanceof ImportError ? error.message : failure })
    } finally {
      setBusy(false)
    }
  }
  const save = (name: string, type: string, content: () => Promise<string> | string) =>
    attempt(async () => saveFile(name, await content(), type), 'No se ha podido crear el archivo.')

  function read(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // permite elegir otra vez el mismo archivo
    if (!file) return
    void attempt(async () => {
      if (file.size > MAX_BYTES) throw new ImportError('El archivo es demasiado grande.')
      const content = await file.text()
      const isBackup = /^\uFEFF?\s*[{[]/.test(content)
      const result = isBackup
        ? { incoming: parseBackup(content), skippedRows: 0, alreadySaved: 0 }
        : importCsv(content, { workouts: workouts!, body: body! })
      setPending({ ...result, isBackup })
    }, 'No se ha podido leer el archivo.')
  }

  const today = dayKey(Date.now())
  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to="/perfil" />
      <h1 className="mt-2 mb-6 text-2xl font-bold tracking-tight">Tus datos</h1>
      <div className="space-y-8">
        {message && <Notice tone={message.tone}>{message.text}</Notice>}
        <section>
          <h2 className="text-lg font-semibold">Copia de seguridad</h2>
          <p className="mt-1 mb-4 text-pretty text-muted">
            Un archivo con todo menos las fotos de progreso. Guárdalo fuera de este móvil.
          </p>
          <Button disabled={busy} onClick={() => save(`gymtrack-${today}.json`, 'application/json', () => createBackup(owner))}>
            <Download size={20} aria-hidden />
            Guardar copia
          </Button>
        </section>
        <section>
          <h2 className="text-lg font-semibold">Recuperar una copia</h2>
          <p className="mt-1 mb-4 text-pretty text-muted">
            Elige el archivo de la copia o un CSV. Verás lo que contiene antes de cambiar nada.
          </p>
          <input
            ref={input}
            type="file"
            accept=".json,.csv,application/json,text/csv"
            aria-label="Archivo de la copia"
            className="hidden"
            onChange={read}
          />
          <Button variant="secondary" loading={busy} onClick={() => input.current?.click()}>
            {!busy && <Upload size={20} aria-hidden />}
            Elegir archivo
          </Button>
        </section>
        {(workouts.length > 0 || body.length > 0) && (
          <section>
            <h2 className="text-lg font-semibold">Hoja de cálculo</h2>
            <p className="mt-1 mb-4 text-pretty text-muted">Para abrir tus datos en Excel o Google Sheets.</p>
            <div className="space-y-3">
              {workouts.length > 0 && (
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => save(`gymtrack-entrenos-${today}.csv`, 'text/csv', () => workoutsToCsv(workouts))}
                >
                  <FileSpreadsheet size={20} aria-hidden />
                  Exportar entrenos
                </Button>
              )}
              {body.length > 0 && (
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => save(`gymtrack-medidas-${today}.csv`, 'text/csv', () => bodyToCsv(body))}
                >
                  <FileSpreadsheet size={20} aria-hidden />
                  Exportar peso y medidas
                </Button>
              )}
            </div>
          </section>
        )}
      </div>

      <Sheet
        open={pending !== null}
        title={pending?.isBackup ? 'Restaurar copia' : 'Importar CSV'}
        onClose={() => setPending(null)}
      >
        {pending && (
          <ImportPreview
            pending={pending}
            onCancel={() => setPending(null)}
            onConfirm={() => {
              const { incoming } = pending
              setPending(null)
              void attempt(async () => {
                await importRecords(owner, incoming)
                setMessage({ tone: 'info', text: 'Datos importados.' })
              }, 'No se ha podido importar. Tus datos siguen como estaban.')
            }}
          />
        )}
      </Sheet>
    </main>
  )
}

interface PreviewProps {
  pending: Pending
  onCancel: () => void
  onConfirm: () => void
}

function ImportPreview({ pending: { incoming, isBackup, skippedRows, alreadySaved }, onCancel, onConfirm }: PreviewProps) {
  const counts = COUNTED.map(([c, one, many]) => ({ n: incoming[c]?.length ?? 0, one, many })).filter((c) => c.n > 0)
  const isEmpty = counts.length === 0 && !incoming.profiles?.length
  return (
    <>
      {isEmpty ? (
        <p className="text-muted">No hay nada nuevo que importar.</p>
      ) : (
        <ul className="space-y-1.5">
          {incoming.profiles?.length ? <li>Tu perfil y tus ajustes</li> : null}
          {counts.map(({ n, one, many }) => (
            <li key={many}>
              <span className="font-mono font-medium">{n.toLocaleString('es-ES')}</span> {n === 1 ? one : many}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 mb-5 space-y-2 text-sm text-pretty text-muted">
        {isBackup && !isEmpty && (
          <p>Lo que esté en la copia vuelve a quedar como entonces. Lo que hayas añadido después se conserva.</p>
        )}
        {alreadySaved > 0 && (
          <p>{alreadySaved === 1 ? 'Un entreno ya lo tenías' : `${alreadySaved} entrenos ya los tenías`} y no se duplica.</p>
        )}
        {skippedRows > 0 && (
          <p>
            {skippedRows === 1 ? 'Una fila no se importa' : `${skippedRows} filas no se importan`}: falta algún dato o el
            ejercicio no está en la app.
          </p>
        )}
      </div>
      <div className="space-y-3">
        {!isEmpty && <Button onClick={onConfirm}>{isBackup ? 'Restaurar' : 'Importar'}</Button>}
        <Button variant="secondary" onClick={onCancel}>
          {isEmpty ? 'Cerrar' : 'Cancelar'}
        </Button>
      </div>
    </>
  )
}
