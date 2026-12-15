import type { ComponentChildren } from 'preact'
import type { Media } from './media'
import type { DownloadOptions } from './download'
import type { Shape } from './theme'
import type { DownloadContext } from '../../shared/yt-dlp'

export interface BackdropProps {
  shape: Shape
}

export interface ThemeControlsProps extends BackdropProps {
  dark: boolean
  onShapeChange: (shape: Shape) => void
  onThemeToggle: () => void
}

export interface ChipProps {
  selected: boolean
  onClick: () => void
  children: ComponentChildren
  disabled?: boolean
}

export interface SegmentOption<T extends string> {
  value: T
  label: string
  icon?: ComponentChildren
  disabled?: boolean
  hint?: string
}

export interface SegmentedProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: SegmentOption<T>[]
}

export interface SectionProps {
  label: string
  children: ComponentChildren
  aside?: ComponentChildren
}

export interface ThumbProps {
  thumbnail?: string
  hue: number
  class?: string
  children?: ComponentChildren
}

export interface LinkFormProps {
  url: string
  loading: boolean
  disabled?: boolean
  onUrlChange: (url: string) => void
  onAnalyze: () => void
  onReset: () => void
}

export interface ExampleLinksProps {
  onSelect: (url: string) => void
}

export interface MediaCardProps {
  media: Media
}

export interface OptionsProps {
  options: DownloadOptions
  onChange: (options: DownloadOptions) => void
}

export interface SelectionProps extends OptionsProps {
  media: Media
}

export interface DownloadPanelProps extends SelectionProps {
  url: string
  progress: number | null
  downloading: boolean
  status: string
  downloadContext?: DownloadContext
  onCancel: () => void
  onDownload: () => void
}

export interface DownloadButtonProps {
  selectedCount: number
  enabled: boolean
  downloading: boolean
  progress: number | null
  onClick: () => void
}
