import { useState } from 'react'
import { ChevronRight, Share, SquarePlus } from 'lucide-react'
import { install, isInstalled, isIOS, pwaStore } from '@/lib/pwa'
import { Sheet } from '@/ui/Sheet'

/** Solo aparece si la app se puede instalar y aún no lo está. */
export function InstallRow() {
  const { install: prompt } = pwaStore.use()
  const [help, setHelp] = useState(false)
  if (isInstalled() || (!prompt && !isIOS())) return null
  return (
    <>
      <button
        type="button"
        onClick={() => (prompt ? void install() : setHelp(true))}
        className="flex min-h-14 w-full items-center gap-3 rounded-xl bg-surface px-4 py-2.5 text-left"
      >
        <span className="flex-1">
          <span className="block font-medium">Instalar la app</span>
          <span className="block text-sm text-muted">Con su icono y a pantalla completa</span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
      </button>
      <Sheet open={help} title="Instalar en iPhone o iPad" onClose={() => setHelp(false)}>
        <ol className="space-y-4">
          <li className="flex gap-3">
            <Share size={22} className="shrink-0 text-accent-ink" aria-hidden />
            Abre esta página en Safari y toca Compartir.
          </li>
          <li className="flex gap-3">
            <SquarePlus size={22} className="shrink-0 text-accent-ink" aria-hidden />
            Elige «Añadir a pantalla de inicio».
          </li>
        </ol>
        <p className="mt-5 text-sm text-pretty text-muted">
          La app instalada guarda sus datos aparte de Safari. Si ya has apuntado algo sin cuenta, guarda antes una copia en
          «Tus datos» y restáurala después en la app.
        </p>
      </Sheet>
    </>
  )
}
