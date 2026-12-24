import type { SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
}

/** Desplegable nativo: en el móvil abre el selector del sistema. */
export const Select = ({ label, className = '', children, ...rest }: Props) => (
  <div className={`relative ${className}`}>
    <select
      aria-label={label}
      className="min-h-11 w-full appearance-none truncate rounded-xl bg-raised pr-9 pl-3.5 text-base font-medium"
      {...rest}
    >
      {children}
    </select>
    <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-hidden />
  </div>
)
