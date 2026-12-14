import { Check, Download, Loader2 } from 'lucide-preact'
import type { DownloadButtonProps } from '../types/components'

export default function DownloadButton({ selectedCount, enabled, progress, onClick }: DownloadButtonProps) {
  const downloading = progress !== null && progress < 100
  let label = 'Descargar'
  let icon = <Download className="size-5" />

  if (selectedCount > 1) label += ` ${selectedCount} elementos`

  if (downloading) {
    label = `${Math.floor(progress)}%`
    icon = <Loader2 className="size-5 animate-spin" />
  } else if (progress === 100) {
    label = 'Listo · descargar otra vez'
    icon = <Check className="size-5" />
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!enabled || downloading}
      class="relative flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-primary text-base font-bold text-primary-foreground shadow-[0_15px_40px_-15px_var(--primary)] transition hover:brightness-110 disabled:opacity-50"
    >
      {progress !== null && (
        <span class="absolute inset-y-0 left-0 bg-foreground/15 transition-[width]" style={{ width: `${progress}%` }} />
      )}
      <span class="relative inline-flex items-center gap-2">
        {icon}
        {label}
      </span>
    </button>
  )
}
