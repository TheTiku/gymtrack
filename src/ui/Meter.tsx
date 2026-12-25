/** Barra de avance hacia un objetivo. El texto con los números va siempre al lado. */
export function Meter({ label, value, max }: { label: string; value: number; max: number }) {
  const percent = Math.min(100, (value / max) * 100)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.floor(percent)}
      className="h-2 overflow-hidden rounded-full bg-raised"
    >
      <div className="h-full rounded-full bg-accent-bar transition-[width] duration-500" style={{ width: `${percent}%` }} />
    </div>
  )
}
