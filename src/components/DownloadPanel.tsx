import type { DownloadPanelProps } from '../types/components'
import { buildCommand, canDownload, getSelectedCount } from '../services/download'
import MediaSelection from './MediaSelection'
import FormatOptions from './FormatOptions'
import SubtitleOptions from './SubtitleOptions'
import DownloadButton from './DownloadButton'

export default function DownloadPanel({ media, url, options, progress, onChange, onDownload }: DownloadPanelProps) {
  return (
    <div class="space-y-7 rounded-3xl border bg-card p-5 backdrop-blur-xl sm:p-6">
      {media.kind !== 'video' && (
        <MediaSelection media={media} options={options} onChange={onChange} />
      )}
      <FormatOptions options={options} onChange={onChange} />
      <SubtitleOptions options={options} onChange={onChange} />
      <details class="group rounded-2xl bg-muted/60 px-4 py-3 text-sm">
        <summary class="cursor-pointer select-none font-semibold text-muted-foreground">Comando equivalente</summary>
        <code class="mt-2 block break-all font-mono text-xs leading-relaxed">
          {buildCommand(url, media, options)}
        </code>
      </details>
      <div class="space-y-3">
        <DownloadButton
          selectedCount={getSelectedCount(media, options)}
          enabled={canDownload(media, options)}
          progress={progress}
          onClick={onDownload}
        />
      </div>
    </div>
  )
}
