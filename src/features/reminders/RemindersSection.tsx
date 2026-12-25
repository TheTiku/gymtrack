import { useEffect, useState } from 'react'
import { Bell, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '@/app/account'
import { syncNow } from '@/db/sync'
import { isGuest, sessionStore } from '@/features/auth/session'
import { saveProfile } from '@/features/profile/profile'
import { isInstalled, isIOS } from '@/lib/pwa'
import { Button } from '@/ui/Button'
import { Field } from '@/ui/Field'
import { Notice } from '@/ui/Notice'
import { Sheet } from '@/ui/Sheet'
import {
  areRemindersConfigured,
  canReceivePush,
  DAY_NAMES,
  describeReminder,
  isSubscribed,
  subscribe,
  unsubscribe,
  useReminder,
  type Reminder,
} from './reminders'

export function RemindersSection() {
  const reminder = useReminder()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(false)
  useEffect(() => {
    if (areRemindersConfigured && canReceivePush()) void isSubscribed().then(setActive)
  }, [])
  if (!areRemindersConfigured) return null

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-14 w-full items-center gap-3 rounded-xl bg-surface px-4 py-2.5 text-left"
      >
        <span className="flex-1">
          <span className="block font-medium">Recordatorios de entreno</span>
          <span className="block text-sm text-pretty text-muted">
            {active ? describeReminder(reminder) : 'Desactivados en este dispositivo'}
          </span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
      </button>
      <Sheet open={open} title="Recordatorios de entreno" onClose={() => setOpen(false)}>
        <ReminderForm reminder={reminder} active={active} onActive={setActive} />
      </Sheet>
    </>
  )
}

interface FormProps {
  reminder: Reminder
  active: boolean
  onActive: (active: boolean) => void
}

function ReminderForm({ reminder, active, onActive }: FormProps) {
  const { owner } = useAccount()
  const { account, expired } = sessionStore.use()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!account || isGuest(account) || expired)
    return (
      <>
        <p className="mb-5 text-pretty text-muted">
          Los avisos se envían desde la nube, para que lleguen con la app cerrada. Hace falta haber entrado con tu cuenta.
        </p>
        <Link
          to={expired ? '/acceso' : '/acceso?modo=crear'}
          className="flex min-h-12 items-center justify-center rounded-xl bg-accent px-5 font-semibold text-on-accent"
        >
          {expired ? 'Volver a entrar' : 'Crear cuenta'}
        </Link>
      </>
    )
  // En iPhone solo existen los avisos dentro de la app instalada.
  if (!canReceivePush())
    return (
      <p className="text-pretty text-muted">
        {isIOS() && !isInstalled()
          ? 'En iPhone y iPad, los avisos solo funcionan con la app instalada. Instálala desde Perfil y vuelve aquí.'
          : 'Este navegador no permite recibir avisos.'}
      </p>
    )

  const save = (patch: Partial<Reminder>) => void saveProfile(owner, { reminder: { ...reminder, ...patch } })

  async function toggle() {
    setBusy(true)
    setError('')
    try {
      if (active) {
        await unsubscribe()
        onActive(false)
      } else if (await subscribe()) {
        await saveProfile(owner, { reminder }) // guarda también los valores por defecto
        await syncNow()
        onActive(true)
      } else setError('No hay permiso para enviarte avisos. Puedes darlo en los ajustes del navegador o del móvil.')
    } catch (e) {
      console.warn('Recordatorios:', e)
      onActive(await isSubscribed())
      setError('No se ha podido cambiar. Comprueba la conexión e inténtalo otra vez.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Días</legend>
        <div className="grid grid-cols-7 gap-1">
          {DAY_NAMES.map((name, i) => {
            const on = reminder.days.includes(i + 1)
            return (
              <button
                key={name}
                type="button"
                aria-label={name}
                aria-pressed={on}
                onClick={() => save({ days: on ? reminder.days.filter((d) => d !== i + 1) : [...reminder.days, i + 1] })}
                className={`h-12 rounded-xl font-medium ${on ? 'bg-accent text-on-accent' : 'bg-raised'}`}
              >
                {'LMXJVSD'[i]}
              </button>
            )
          })}
        </div>
        {reminder.days.length === 0 && <p className="mt-2 text-sm text-muted">Elige al menos un día para que te lleguen avisos.</p>}
      </fieldset>
      <Field
        label="Hora"
        type="time"
        required
        value={reminder.time}
        onChange={(e) => e.target.value && save({ time: e.target.value })}
        hint="Los días y la hora valen para todos tus dispositivos con avisos activados."
      />
      {error && <Notice tone="error">{error}</Notice>}
      <Button
        variant={active ? 'secondary' : 'primary'}
        loading={busy}
        disabled={!active && reminder.days.length === 0}
        onClick={toggle}
      >
        <Bell size={20} aria-hidden />
        {active ? 'Desactivar en este dispositivo' : 'Activar en este dispositivo'}
      </Button>
    </div>
  )
}
