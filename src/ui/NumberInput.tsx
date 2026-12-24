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
        const number = parseNumber(next)
        if (number === null || number > max || (integer && !Number.isInteger(number))) return
        setText(next)
        onChange(number)
      }}
      onBlur={() => setText(null)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className="min-h-11 w-full min-w-0 rounded-lg bg-raised text-center font-mono text-base font-semibold placeholder:font-normal placeholder:text-muted"
    />
  )
}
