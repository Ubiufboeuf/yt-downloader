import type { SegmentedProps } from '../types/components'

export default function Segmented<T extends string> ({ value, onChange, options }: SegmentedProps<T>) {
  return (
    <div class='grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-muted p-1'>
      {options.map(option => {
        const selected = value === option.value
        const color = selected
          ? 'bg-background text-foreground shadow-sm'
          : 'text-muted-foreground hover:text-foreground'

        return (
          <button
            key={option.value}
            type='button'
            disabled={option.disabled}
            title={option.hint}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            class={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40 ${color}`}
          >
            {option.icon}
            <span class='truncate'>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
