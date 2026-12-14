import { LANGUAGES } from '../constants/download.ts'
import type { DownloadOptions } from '../types/download.ts'
import type { Media } from '../types/media.ts'

export function getSelectedCount(media: Media, options: DownloadOptions): number {
  if (media.kind === 'video' || options.scope === 'one') return 1
  if (options.scope === 'all') return media.count ?? 0

  const [start, end] = options.range
  return Math.max(0, end - start + 1)
}

export function isRangeValid(media: Media, options: DownloadOptions): boolean {
  const [start, end] = options.range

  return Number.isInteger(start) && Number.isInteger(end)
    && start >= 1 && end >= start
    && (media.count === null || end <= media.count)
}

export function canDownload(media: Media, options: DownloadOptions): boolean {
  if (options.format !== 'audio' && options.resolutions.length === 0) return false
  if (options.subtitles !== 'none' && options.languages.length === 0) return false
  if (options.format === 'audio' && options.subtitles === 'embed') return false
  if (media.kind === 'video') return true
  if (options.scope === 'range') return isRangeValid(media, options)
  if (options.scope === 'all') return media.kind !== 'mix'

  return Number.isInteger(options.pick) && options.pick >= 1
    && (media.count === null || options.pick <= media.count)
}

// POSIX shell quoting, for display only. Never execute this string as a shell command.
function quoteArgument(value: string): string {
  return `'${value.replaceAll("'", "'\\''")}'`
}

export function buildCommand(url: string, media: Media, options: DownloadOptions): string {
  const args = ['yt-dlp']

  if (options.format === 'audio') {
    const [format, quality] = options.audioFormat.split(' · ')
    args.push('-x', '--audio-format', format!)
    if (quality) args.push('--audio-quality', quality)
  } else {
    // Preserve the original preview's policy: use the highest selected resolution as a cap.
    const heights = options.resolutions.map(resolution => parseInt(resolution, 10))
    const height = heights.length ? Math.max(...heights) : 1080
    const video = `bv*[height<=${height}]`
    const selector = options.format === 'av' ? `${video}+ba/b[height<=${height}]` : `bv[height<=${height}]`
    args.push('-f', quoteArgument(selector))
  }

  if (media.kind === 'video') {
    args.push('--no-playlist')
  } else if (options.scope === 'one') {
    args.push('-I', String(options.pick))
  } else if (options.scope === 'range') {
    args.push('-I', options.range.join(':'))
  }

  if (options.subtitles !== 'none') {
    args.push('--write-subs')
    if (options.autoSubtitles) args.push('--write-auto-subs')

    const codes = LANGUAGES.filter(language => options.languages.includes(language.label))
      .map(language => language.code)
    args.push('--sub-langs', codes.join(','))

    if (options.subtitles === 'embed') args.push('--embed-subs')
  }

  args.push('--', quoteArgument(url))
  return args.join(' ')
}
