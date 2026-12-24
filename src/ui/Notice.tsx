import type { ReactNode } from 'react'

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error'; children: ReactNode }) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border bg-surface px-4 py-3 text-sm text-pretty ${tone === 'error' ? 'border-danger text-danger' : 'border-line text-ink'}`}
    >
      {children}
    </p>
  )
}
