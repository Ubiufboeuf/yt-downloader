export type MediaKind = 'video' | 'playlist' | 'mix'

export interface MediaItem {
  id?: string
  url?: string
  title: string
  duration: string
  thumbnail?: string
  hue: number
}

export interface Media {
  kind: MediaKind
  site: string
  title: string
  channel: string
  duration: string
  views: string
  date: string
  thumbnail?: string
  hue: number
  palette: number[]
  count: number | null
  items: MediaItem[]
  availableResolutions?: {
    av: string[]
    video: string[]
  }
}
