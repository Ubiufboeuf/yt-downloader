import { Film, Music, VideoOff } from 'lucide-preact'
import { AUDIO_FORMATS, RESOLUTIONS } from '../constants/download'
import type { OptionsProps } from '../types/components'
import type { DownloadFormat } from '../types/download'
import Section from './Section'
import Segmented from './Segmented'
import Chip from './Chip'

export default function FormatOptions ({ options, onChange }: OptionsProps) {
  const { format, resolutions, audioFormat } = options
  const allSelected = resolutions.length === RESOLUTIONS.length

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
              onClick={() => onChange({ ...options, resolutions: allSelected ? [] : [...RESOLUTIONS] })}
              class='text-xs font-semibold text-primary'
            >
              {allSelected ? 'Ninguna' : 'Todas'}
            </button>
          )}
        >
          <div class='flex flex-wrap gap-2'>
            {RESOLUTIONS.map(resolution => (
              <Chip
                key={resolution}
                selected={resolutions.includes(resolution)}
                onClick={() => toggleResolution(resolution)}
              >
                {resolution}
                {resolution === '2160p' && <span class='text-[10px] opacity-70'>4K</span>}
              </Chip>
            ))}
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
