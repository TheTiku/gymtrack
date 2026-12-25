import { useState, type Ref } from 'react'
import { formatNumber, parseNumber } from '@/lib/units'

interface Props {
  label: string
  value: number | null
  placeholder: number | null
  onChange: (value: number | null) => void
  integer?: boolean
  max: number
  ref?: Ref<HTMLInputElement>
}

/** Campo numérico con coma o punto. Mientras se escribe conserva el texto tal cual ("62,"). */
export function NumberInput({ label, value, placeholder, onChange, integer, max, ref }: Props) {
  const [text, setText] = useState<string | null>(null)
  return (
    <input
      ref={ref}
      type="text"
      inputMode={integer ? 'numeric' : 'decimal'}
      autoComplete="off"
      enterKeyHint="done"
      aria-label={label}
      value={text ?? (value === null ? '' : formatNumber(value).replace(/\./g, ''))}
      placeholder={placeholder === null ? '–' : formatNumber(placeholder).replace(/\./g, '')}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const next = e.target.value
        if (next === '') {
          setText('')
          return onChange(null)
        }
        // "," es el principio de ",5": si se descartase, quedaría un 5.
        if (/^[.,]$/.test(next) && !integer) {
          setText(next)
          return onChange(null)
        }
        const number = parseNumber(next)
        if (number === null || number > max || (integer && !Number.isInteger(number))) return
        setText(next)
        onChange(number)
      }}
      onBlur={() => setText(null)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className="min-h-12 w-full min-w-0 rounded-xl bg-raised text-center text-lg font-semibold placeholder:font-normal placeholder:text-muted"
    />
  )
}
