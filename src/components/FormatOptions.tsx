import { Film, Music, VideoOff } from 'lucide-preact'
import { AUDIO_FORMATS, RESOLUTIONS, MAX_RESOLUTION } from '../constants/download'
import type { SelectionProps } from '../types/components'
import type { DownloadFormat } from '../types/download'
import { useState } from 'preact/hooks'
import { isValidResolution } from '../services/download'
import Section from './Section'
import Segmented from './Segmented'
import Chip from './Chip'

export default function FormatOptions ({ media, options, onChange }: SelectionProps) {
  const { format, resolutions, audioFormat } = options
  const [customResolution, setCustomResolution] = useState('')

  const detectedResolutions = format === 'video'
    ? media.availableResolutions?.video
    : media.availableResolutions?.av

  const availableResolutions = [...new Set([
    ...(detectedResolutions ?? RESOLUTIONS),
    ...resolutions
  ])].sort((a, b) => parseInt(b, 10) - parseInt(a, 10))

  const allSelected = availableResolutions.every(value => resolutions.includes(value))
  const customValue = `${customResolution}p`
  const canAddResolution = isValidResolution(customValue) && !resolutions.includes(customValue)

  function changeFormat (format: DownloadFormat) {
    const subtitles = format === 'audio' && options.subtitles === 'embed'
      ? 'none'
      : options.subtitles

    onChange({ ...options, format, subtitles })
  }

  function toggleResolution (resolution: string) {
    const selected = resolutions.includes(resolution)
    const nextResolutions = selected
      ? resolutions.filter(value => value !== resolution)
      : [...resolutions, resolution]

    onChange({ ...options, resolutions: nextResolutions })
  }

  function addResolution () {
    if (!canAddResolution) return

    onChange({ ...options, resolutions: [...resolutions, customValue] })
    setCustomResolution('')
  }

  return (
    <>
      <Section label='Formato'>
        <Segmented<DownloadFormat>
          value={format}
          onChange={changeFormat}
          options={[
            { value: 'av', label: 'Vídeo + audio', icon: <Film class='size-4' /> },
            { value: 'audio', label: 'Solo audio', icon: <Music class='size-4' /> },
            { value: 'video', label: 'Sin audio', icon: <VideoOff class='size-4' /> }
          ]}
        />
      </Section>
      {format === 'audio' ? (
        <Section label='Calidad de audio'>
          <div class='flex flex-wrap gap-2'>
            {AUDIO_FORMATS.map(value => (
              <Chip
                key={value}
                selected={audioFormat === value}
                onClick={() => onChange({ ...options, audioFormat: value })}
              >
                {value}
              </Chip>
            ))}
          </div>
        </Section>
      ) : (
        <Section
          label='Resoluciones'
          aside={(
            <button
              type='button'
              onClick={() => onChange({ ...options, resolutions: allSelected ? [] : availableResolutions })}
              class='text-xs font-semibold text-primary'
            >
              {allSelected ? 'Ninguna' : 'Todas'}
            </button>
          )}
        >
          <p class='text-xs text-muted-foreground'>
            {detectedResolutions
              ? 'Resoluciones detectadas en el contenido.'
              : 'Resoluciones disponibles sin verificar.'}
          </p>
          <div class='flex flex-wrap gap-2'>
            {availableResolutions.map(resolution => (
              <Chip
                key={resolution}
                selected={resolutions.includes(resolution)}
                onClick={() => toggleResolution(resolution)}
              >
                {resolution}
                {resolution === '2160p' && <span class='text-[10px] opacity-70'>4K</span>}
                {detectedResolutions && !detectedResolutions.includes(resolution) && (
                  <span class='text-[10px] opacity-70'>Límite</span>
                )}
              </Chip>
            ))}
          </div>
          <div class='flex flex-wrap items-center gap-2'>
            <input
              type='number'
              min={1}
              max={MAX_RESOLUTION}
              step={1}
              placeholder='Personalizada'
              aria-label='Resolución personalizada'
              value={customResolution}
              onInput={event => setCustomResolution(event.currentTarget.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') addResolution()
              }}
              class='w-36 rounded-xl border bg-background/60 px-3 py-2 text-sm'
            />
            <span class='text-sm text-muted-foreground'>p</span>
            <button
              type='button'
              disabled={!canAddResolution}
              onClick={addResolution}
              class='rounded-xl border px-3 py-2 text-sm transition hover:bg-accent disabled:opacity-40'
            >
              Agregar
            </button>
          </div>
          <p class='text-xs text-muted-foreground'>Se descarga la mejor resolución disponible hasta la mayor seleccionada.</p>
          {resolutions.length === 0 && (
            <p class='text-xs text-destructive'>Elige al menos una resolución.</p>
          )}
        </Section>
      )}
    </>
  )
}
