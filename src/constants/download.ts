import type { DownloadOptions } from '../types/download.ts'

export const RESOLUTIONS = ['2160p', '1440p', '1080p', '720p', '480p', '360p', '240p', '144p']
export const MAX_RESOLUTION = 8192
export const AUDIO_FORMATS = ['opus · 160k', 'm4a · 128k', 'mp3 · 320k', 'flac']

export const LANGUAGES = [
  { label: 'Español', code: 'es' },
  { label: 'English', code: 'en' },
  { label: 'Português', code: 'pt' },
  { label: 'Français', code: 'fr' },
  { label: 'Deutsch', code: 'de' },
  { label: '日本語', code: 'ja' }
]

export const DEFAULT_DOWNLOAD_OPTIONS: DownloadOptions = {
  scope: 'all',
  pick: 1,
  range: [1, 10],
  format: 'av',
  resolutions: ['1080p'],
  audioFormat: 'opus · 160k',
  subtitles: 'none',
  languages: ['Español'],
  autoSubtitles: false
}
