import { useId, type InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  /** Cuando el título de la pantalla ya lo dice: solo lo lee el lector de pantalla. */
  hideLabel?: boolean
}

export function Field({ label, hint, hideLabel, className = '', ...rest }: Props) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-1.5 block text-sm font-medium'}>
        {label}
      </label>
      {/* 16px como mínimo: por debajo, iOS amplía la página al enfocar. */}
      <input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="min-h-12 w-full rounded-xl border border-control bg-surface px-4 text-base outline-offset-0 placeholder:text-muted"
        {...rest}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
