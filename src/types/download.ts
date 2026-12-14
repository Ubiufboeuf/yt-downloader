export type DownloadScope = 'one' | 'range' | 'all'
export type DownloadFormat = 'av' | 'audio' | 'video'
export type SubtitleMode = 'none' | 'embed' | 'file'
export type DownloadRange = [number, number]

export interface DownloadOptions {
  scope: DownloadScope
  pick: number
  range: DownloadRange
  format: DownloadFormat
  resolutions: string[]
  audioFormat: string
  subtitles: SubtitleMode
  languages: string[]
  autoSubtitles: boolean
}
