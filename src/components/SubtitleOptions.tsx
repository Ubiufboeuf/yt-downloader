import { Download, Subtitles, X } from 'lucide-preact'
import { LANGUAGES } from '../constants/download'
import type { OptionsProps } from '../types/components'
import type { SubtitleMode } from '../types/download'
import Section from './Section'
import Segmented from './Segmented'
import Chip from './Chip'

export default function SubtitleOptions({ options, onChange }: OptionsProps) {
  const { subtitles, languages, autoSubtitles, format } = options

  function toggleLanguage(language: string) {
    const selected = languages.includes(language)
    const nextLanguages = selected
      ? languages.filter(value => value !== language)
      : [...languages, language]

    onChange({ ...options, languages: nextLanguages })
  }

  return (
    <Section label="Subtítulos">
      <Segmented<SubtitleMode>
        value={subtitles}
        onChange={subtitles => onChange({ ...options, subtitles })}
        options={[
          { value: 'none', label: 'Sin subtítulos', icon: <X className="size-4" /> },
          { value: 'embed', label: 'Incrustados', icon: <Subtitles className="size-4" />, disabled: format === 'audio' },
          { value: 'file', label: 'Archivo aparte', icon: <Download className="size-4" /> }
        ]}
      />
      {subtitles !== 'none' && (
        <div class="space-y-3 pt-1">
          <div class="flex flex-wrap gap-2">
            {LANGUAGES.map(language => (
              <Chip
                key={language.code}
                selected={languages.includes(language.label)}
                onClick={() => toggleLanguage(language.label)}
              >
                {language.label}
              </Chip>
            ))}
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoSubtitles}
            onClick={() => onChange({ ...options, autoSubtitles: !autoSubtitles })}
            class="flex cursor-pointer items-center gap-3 text-left text-sm"
          >
            <span class={`relative h-6 w-10 shrink-0 rounded-full transition ${autoSubtitles ? 'bg-primary' : 'bg-muted'}`}>
              <span class={`absolute top-0.5 size-5 rounded-full bg-background shadow transition-all ${autoSubtitles ? 'left-[1.125rem]' : 'left-0.5'}`} />
            </span>
            Incluir subtítulos generados automáticamente
          </button>
        </div>
      )}
    </Section>
  )
}
