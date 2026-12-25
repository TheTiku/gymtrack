import { useEffect, useRef, useState } from 'react'
import { Check, ChevronRight, CloudOff, LogOut, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { countPhotos } from '@/features/body/photos'
import { syncNow, syncStore, type SyncStatus } from '@/db/sync'
import { isGuest, pendingBeforeSignOut, sessionStore, signOut } from '@/features/auth/session'
import { RemindersSection } from '@/features/reminders/RemindersSection'
import { useDraft } from '@/features/workout/session'
import { textOn } from '@/lib/color'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { BackButton } from '@/ui/Page'
import { Segmented } from '@/ui/Segmented'
import { Sheet } from '@/ui/Sheet'
import { DeleteAccount } from './DeleteAccount'
import { InstallRow } from './InstallRow'
import { PhotoSection } from './PhotoSection'
import { saveProfile, type Profile } from './profile'

const ACCENTS = [
  ['#C6F135', 'Lima'],
  ['#3DDC97', 'Menta'],
  ['#38BDF8', 'Celeste'],
  ['#7C8CFF', 'Índigo'],
  ['#C77DFF', 'Violeta'],
  ['#FF6B9A', 'Rosa'],
  ['#FF6B4A', 'Coral'],
  ['#FFB020', 'Ámbar'],
] as const

const SYNC_TEXT: Record<SyncStatus, string> = {
  idle: 'Todo sincronizado',
  syncing: 'Sincronizando',
  offline: 'Sin conexión. Se sincronizará al recuperarla',
  error: 'No se ha podido sincronizar. Tus datos siguen en este dispositivo',
}

export function ProfileScreen() {
  const { owner, profile } = useAccount()
  const save = (patch: Partial<Profile>) => void saveProfile(owner, patch)
  const [accentOpen, setAccentOpen] = useState(false)

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to="/" />
      <h1 className="mt-2 mb-6 text-2xl font-bold tracking-tight">Perfil</h1>

      <div className="space-y-7">
        <PhotoSection profile={profile} onChange={(photo) => save({ photo })} />
        <NameField name={profile.name} onSave={(name) => save({ name })} />
        <Segmented
          label="¿Qué quieres conseguir?"
          value={profile.goal}
          onChange={(goal) => save({ goal })}
          options={[
            { value: 'fuerza', label: 'Más fuerza' },
            { value: 'hipertrofia', label: 'Más músculo' },
            { value: 'perdida_grasa', label: 'Perder grasa' },
          ]}
        />
        <Segmented
          label="Peso en"
          value={profile.units}
          onChange={(units) => save({ units })}
          options={[
            { value: 'kg', label: 'Kilos (kg)' },
            { value: 'lb', label: 'Libras (lb)' },
          ]}
        />
        <Segmented
          label="Colores de la pantalla"
          value={profile.theme}
          onChange={(theme) => save({ theme })}
          options={[
            { value: 'dark', label: 'Oscuro' },
            { value: 'light', label: 'Claro' },
            { value: 'system', label: 'Automático' },
          ]}
        />

        <button
          type="button"
          onClick={() => setAccentOpen(true)}
          className="flex min-h-14 w-full items-center gap-3 rounded-xl bg-surface px-4 text-left"
        >
          <span className="flex-1 font-medium">Color de los botones</span>
          <span className="size-6 rounded-full bg-accent" />
          <ChevronRight size={20} className="text-muted" aria-hidden />
        </button>

        <div>
          <Segmented
            label="Cuánto detalle quieres ver"
            value={profile.expert ? 'completa' : 'sencilla'}
            onChange={(v) => save({ expert: v === 'completa' })}
            options={[
              { value: 'sencilla', label: 'Lo justo' },
              { value: 'completa', label: 'Todo' },
            ]}
          />
          <p className="mt-2 text-sm text-pretty text-muted">
            Con «Todo» verás también el esfuerzo de cada serie (RPE), los discos de la barra, las superseries, las proteínas,
            hidratos y grasas de la dieta, y más gráficas.
          </p>
        </div>

        <div className="space-y-3">
          <RemindersSection />
          <Link to="/perfil/datos" className="flex min-h-14 items-center gap-3 rounded-xl bg-surface px-4 py-2.5">
            <span className="flex-1">
              <span className="block font-medium">Tus datos</span>
              <span className="block text-sm text-muted">Guardar una copia o recuperarla</span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
          </Link>
          <InstallRow />
        </div>
        <AccountSection />

        <p className="text-sm text-pretty text-muted">
          Ilustraciones de ejercicios:{' '}
          <a className="underline" href="https://github.com/everkinetic/data" target="_blank" rel="noreferrer">
            Everkinetic
          </a>
          , de Greg Priday, con licencia{' '}
          <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noreferrer">
            CC BY-SA 4.0
          </a>
          .
        </p>
      </div>

      <Sheet open={accentOpen} title="Color de los botones" onClose={() => setAccentOpen(false)}>
        <AccentPicker value={profile.accent} onChange={(accent) => save({ accent })} />
      </Sheet>
    </main>
  )
}

/** Guarda poco después de dejar de escribir, o al salir del campo o de la pantalla. */
function NameField({ name, onSave }: { name: string; onSave: (name: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const latest = useRef({ draft, name, onSave })
  latest.current = { draft, name, onSave }

  const commit = () => {
    const { draft, name, onSave } = latest.current
    if (draft !== null && draft.trim() !== name) onSave(draft.trim())
  }

  useEffect(() => {
    if (draft === null) return
    const timer = setTimeout(commit, 600)
    return () => clearTimeout(timer)
  }, [draft])
  useEffect(() => commit, [])

  return (
    <Field
      label="Nombre"
      autoComplete="given-name"
      maxLength={40}
      value={draft ?? name}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
    />
  )
}

function AccentPicker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  // El selector nativo emite un cambio por cada píxel: se guarda al detenerse.
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  useEffect(() => {
    if (draft === value) return
    const timer = setTimeout(() => onChange(draft.toUpperCase()), 200)
    return () => clearTimeout(timer)
  }, [draft])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        {ACCENTS.map(([hex, label]) => {
          const selected = value.toUpperCase() === hex
          return (
            <button
              key={hex}
              type="button"
              aria-label={label}
              aria-pressed={selected}
              onClick={() => onChange(hex)}
              className="mx-auto grid size-14 place-items-center rounded-full transition active:scale-95"
              style={{ background: hex, color: textOn(hex) }}
            >
              {selected && <Check size={24} strokeWidth={3} aria-hidden />}
            </button>
          )
        })}
      </div>
      <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl bg-raised px-4">
        <span className="flex-1 font-medium">Otro color</span>
        <span className="font-mono text-sm text-muted">{draft.toUpperCase()}</span>
        <input
          type="color"
          value={draft.toLowerCase()}
          onChange={(e) => setDraft(e.target.value)}
          className="size-11 cursor-pointer rounded-lg bg-transparent"
        />
      </label>
    </div>
  )
}

function AccountSection() {
  const { account, expired } = sessionStore.use()
  const { status } = syncStore.use()
  const draft = useDraft()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState<number | null>(null)
  const [photos, setPhotos] = useState(0)
  const [busy, setBusy] = useState(false)
  if (!account) return null

  if (isGuest(account))
    return (
      <section className="rounded-2xl border border-line p-5">
        <h2 className="font-semibold">Usas la app sin cuenta</h2>
        <p className="mt-1 mb-4 text-pretty text-muted">
          Tus datos están solo en este dispositivo. Con una cuenta tendrás una copia en la nube y podrás usarlos en otros.
        </p>
        <Link
          to="/acceso?modo=crear"
          className="flex min-h-12 items-center justify-center rounded-xl bg-accent px-5 font-semibold text-on-accent"
        >
          Crear cuenta
        </Link>
      </section>
    )

  async function openSignOut() {
    setOpen(true)
    setPending(null)
    setPhotos(await countPhotos(account!.owner))
    setPending(await pendingBeforeSignOut())
  }

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-medium">Cuenta</h2>
      <div className="rounded-xl bg-surface p-4">
        <p className="truncate font-medium">{account.email}</p>
        <p className="mt-1 text-sm text-muted" role="status">
          {expired ? 'Tu sesión ha caducado. Vuelve a entrar para sincronizar.' : SYNC_TEXT[status]}
        </p>
      </div>
      {expired ? (
        <Link
          to="/acceso"
          className="flex min-h-12 items-center justify-center rounded-xl bg-accent px-5 font-semibold text-on-accent"
        >
          Volver a entrar
        </Link>
      ) : (
        <Button variant="secondary" onClick={() => void syncNow()} disabled={status === 'syncing'}>
          {status === 'offline' ? <CloudOff size={20} aria-hidden /> : <RefreshCw size={20} aria-hidden />}
          Sincronizar ahora
        </Button>
      )}
      <Button variant="ghost" onClick={openSignOut}>
        <LogOut size={20} aria-hidden />
        Cerrar sesión
      </Button>
      {!expired && <DeleteAccount />}

      <Sheet open={open} title="¿Cerrar sesión?" onClose={() => setOpen(false)}>
        <p className="mb-5 text-pretty text-muted" aria-live="polite">
          {pending === null
            ? 'Comprobando si queda algo por subir…'
            : pending > 0
              ? `Hay ${pending} ${pending === 1 ? 'cambio' : 'cambios'} sin subir. Si cierras sesión ahora, se perderán.`
              : 'Tus datos están en la nube. Se quitarán de este dispositivo hasta que vuelvas a entrar.'}
        </p>
        {photos > 0 && (
          <p className="mb-5 text-pretty text-muted">
            Tus fotos de progreso se quedan guardadas en este dispositivo. Las verás otra vez al entrar.
          </p>
        )}
        {draft && <p className="mb-5 font-medium text-danger">También se perderá el entreno que tienes en curso.</p>}
        <div className="space-y-3">
          <Button
            variant="danger"
            loading={busy}
            disabled={pending === null}
            onClick={async () => {
              setBusy(true)
              await signOut().finally(() => setBusy(false))
            }}
          >
            {pending ? 'Cerrar sesión y perder los cambios' : 'Cerrar sesión'}
          </Button>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
        </div>
      </Sheet>
    </section>
  )
}
