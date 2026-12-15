import { EXAMPLE_LINKS } from '../constants/examples'
import type { ExampleLinksProps } from '../types/components'

export default function ExampleLinks ({ onSelect }: ExampleLinksProps) {
  return (
    <div class='mt-5 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground'>
      {EXAMPLE_LINKS.map(example => (
        <button
          key={example.label}
          type='button'
          onClick={() => onSelect(example.url)}
          class='rounded-full border bg-card px-3 py-1 backdrop-blur hover:text-foreground'
        >
          Probar {example.label.toLowerCase()}
        </button>
      ))}
    </div>
  )
}
