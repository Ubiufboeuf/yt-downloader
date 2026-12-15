import { Film, Infinity as InfinityIcon, ListVideo } from 'lucide-preact'
import type { SelectionProps } from '../types/components'
import type { DownloadScope } from '../types/download'
import { getSelectedCount, isRangeValid } from '../services/download'
import Section from './Section'
import Segmented from './Segmented'
import Thumb from './Thumb'

export default function MediaSelection ({ media, options, onChange }: SelectionProps) {
  const { scope, range, pick } = options
  const [start, end] = range
  const total = media.count ?? media.items.length
  const isMix = media.kind === 'mix'
  const selectedCount = getSelectedCount(media, options)
  const unavailableCount = media.items.filter(item => !item.url).length

  function selectItem (position: number) {
    if (scope === 'one' || scope === 'all') {
      onChange({ ...options, scope: 'one', pick: position })
      return
    }

    if (position < start) {
      onChange({ ...options, range: [position, end] })
    } else {
      onChange({ ...options, range: [start, position] })
    }
  }

  function isSelected (position: number): boolean {
    if (scope === 'all') return true
    if (scope === 'one') return position === pick
    return position >= start && position <= end
  }

  return (
    <Section
      label='Qué descargar'
      aside={(
        <span class='text-xs text-muted-foreground'>
          {selectedCount} {selectedCount === 1 ? 'elemento' : 'elementos'}
        </span>
      )}
    >
      <Segmented<DownloadScope>
        value={scope}
        onChange={scope => onChange({ ...options, scope })}
        options={[
          { value: 'one', label: 'Uno', icon: <Film class='size-4' /> },
          { value: 'range', label: 'Rango', icon: <ListVideo class='size-4' /> },
          {
            value: 'all',
            label: 'Completa',
            icon: <InfinityIcon class='size-4' />,
            disabled: isMix,
            hint: isMix ? 'Los mixes se generan sin fin' : undefined
          }
        ]}
      />
      {isMix && (
        <p class='text-xs text-muted-foreground'>
          Vista previa de los primeros elementos del mix. Se descargará exactamente la selección mostrada.
        </p>
      )}
      {scope === 'range' && (
        <div class='flex flex-wrap items-center gap-3 text-sm'>
          <span class='text-muted-foreground'>Del</span>
          <input
            type='number'
            min={1}
            max={total}
            value={start}
            onInput={event => onChange({ ...options, range: [Number(event.currentTarget.value), end] })}
            class='w-20 rounded-xl border bg-background/60 px-3 py-2 font-mono'
            aria-label='Desde'
          />
          <span class='text-muted-foreground'>al</span>
          <input
            type='number'
            min={1}
            max={total}
            value={end}
            onInput={event => onChange({ ...options, range: [start, Number(event.currentTarget.value)] })}
            class='w-20 rounded-xl border bg-background/60 px-3 py-2 font-mono'
            aria-label='Hasta'
          />
          <span class='text-muted-foreground'>de {total}</span>
          {!isRangeValid(media, options) && (
            <span class='text-xs font-semibold text-destructive'>Rango no válido</span>
          )}
        </div>
      )}
      <ol class='max-h-64 space-y-0.5 overflow-y-auto rounded-2xl border bg-background/40 p-1.5'>
        {media.items.map((item, index) => {
          const position = index + 1
          const unavailable = !item.url
          const selected = !unavailable && isSelected(position)

          let color = 'opacity-55 hover:opacity-100'

          if (unavailable) {
            color = 'opacity-40 cursor-not-allowed'
          } else if (selected) {
            color = 'bg-accent'
          }

          return (
            <li key={position}>
              <button
                type='button'
                aria-pressed={selected}
                onClick={() => selectItem(position)}
                class={`grid w-full grid-cols-[2rem_64px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition ${color}`}
                disabled={unavailable}
              >
                <span class='font-mono text-xs text-muted-foreground'>{position}</span>
                <Thumb thumbnail={item.thumbnail} hue={item.hue} class='aspect-video rounded-md' />
                <span class='truncate font-medium'>{item.title}</span>
                <span class='font-mono text-xs text-muted-foreground'>
                  {unavailable ? 'No disponible' : item.duration}
                </span>
              </button>
            </li>
          )
        })}
        {isMix && (
          <li class='py-2 text-center text-xs text-muted-foreground'>… el mix puede seguir generándose</li>
        )}
      </ol>
      {unavailableCount > 0 && (
        <p class='text-xs text-muted-foreground'>
          {unavailableCount === 1
            ? '1 elemento no disponible se excluirá de la descarga.'
            : `${unavailableCount} elementos no disponibles se excluirán de la descarga.`}
        </p>
      )}
    </Section>
  )
}
