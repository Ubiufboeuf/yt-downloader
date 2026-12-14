import { Check } from 'lucide-preact'
import type { ChipProps } from '../types/components'

export default function Chip({ selected, onClick, children, disabled }: ChipProps) {
  const color = selected
    ? 'border-transparent bg-primary text-primary-foreground shadow-sm'
    : 'bg-background/50 text-foreground/80 hover:bg-accent'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      class={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-40 ${color}`}
    >
      {selected && <Check className="size-3.5" />}
      {children}
    </button>
  )
}
