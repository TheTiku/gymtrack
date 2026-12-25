import { useState } from 'react'
import { Segmented } from '@/ui/Segmented'

type Range = '3m' | '1a' | 'todo'
const DAYS = { '3m': 91, '1a': 365, todo: Infinity }

/** Periodo que se muestra en las gráficas. Solo se elige si hay datos (`oldest`) de antes de tres meses. */
export function useRange(oldest = Infinity) {
  const [range, setRange] = useState<Range>('3m')
  const since = (r: Range) => Date.now() - DAYS[r] * 86_400_000
  return {
    inRange: ({ at }: { at: number }) => at >= since(range),
    control: oldest < since('3m') && (
      <Segmented
        label="Periodo"
        hideLabel
        value={range}
        onChange={setRange}
        options={[
          { value: '3m', label: '3 meses' },
          { value: '1a', label: '1 año' },
          { value: 'todo', label: 'Todo' },
        ]}
      />
    ),
  }
}
