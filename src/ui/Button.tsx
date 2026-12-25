import type { ButtonHTMLAttributes } from 'react'
import { LoaderCircle } from 'lucide-react'

const VARIANTS = {
  primary: 'bg-accent text-on-accent',
  secondary: 'bg-raised text-ink',
  ghost: 'text-ink',
  danger: 'border border-danger text-danger',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
  loading?: boolean
}

export function Button({ variant = 'primary', loading, className = '', children, disabled, ...rest }: Props) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl px-5 py-1.5 font-semibold transition active:scale-[0.98] [&>svg]:shrink-0 disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {loading && <LoaderCircle size={20} className="animate-spin" aria-hidden />}
      {children}
    </button>
  )
}
