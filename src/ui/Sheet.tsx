import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props {
  open: boolean
  title: string
  onClose: () => void
  /** Ocupa siempre toda la altura disponible (listas que cambian al filtrar). */
  tall?: boolean
  children: ReactNode
}

export function Sheet({ open, title, onClose, tall, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog?.open) dialog?.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // Solo avisa si la cierra el usuario (atrás o Escape). El evento llega con retraso: si se cerró desde fuera
      // para abrir otra ventana, o ya se ha vuelto a abrir, no debe cerrar nada más.
      onClose={() => open && !ref.current?.open && onClose()}
      // Un toque directo en el <dialog> es un toque en el fondo: el contenido lo cubre entero.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={`sheet rounded-t-3xl bg-surface text-ink ${tall ? 'h-[92dvh]' : ''}`}
    >
      <div className="min-h-full px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <header className="mb-4 flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="-mr-2 grid size-11 place-items-center rounded-full text-muted"
          >
            <X size={22} aria-hidden />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
