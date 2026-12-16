import { AUDIO_FORMATS, LANGUAGES, MAX_RESOLUTION } from '../constants/download.ts'
import { YT_DLP_JS_RUNTIME, getBrowserSessionArgs } from '../../shared/yt-dlp.ts'
import type { DownloadOptions } from '../types/download.ts'
import type { Media } from '../types/media.ts'
import type { DownloadContext } from '../../shared/yt-dlp.ts'

function getSelectedItems (media: Media, options: DownloadOptions) {
  if (options.scope === 'one') {
    if (!Number.isInteger(options.pick) || options.pick < 1) return []

    return media.items.slice(options.pick - 1, options.pick)
  }

  if (options.scope === 'range') {
    if (!isRangeValid(media, options)) return []

    return media.items.slice(options.range[0] - 1, options.range[1])
  }

  return options.scope === 'all' && media.kind !== 'mix' ? media.items : []
}

function getSelectedUrls (media: Media, options: DownloadOptions): string[] {
  const urls: string[] = []

  for (const item of getSelectedItems(media, options)) {
    if (!item.url) continue

    urls.push(item.url)
  }

  return [...new Set(urls)]
}

export function getSelectedCount (media: Media, options: DownloadOptions): number {
  return media.kind === 'video' ? 1 : getSelectedUrls(media, options).length
}

export function isRangeValid (media: Media, options: DownloadOptions): boolean {
  const [start, end] = options.range
  const limit = media.items.length
  return Number.isInteger(start) && Number.isInteger(end)
    && start >= 1 && end >= start && end <= limit
}

export function isValidResolution (resolution: unknown): resolution is string {
  if (typeof resolution !== 'string') return false
  if (!/^[1-9]\d{0,3}p$/.test(resolution)) return false

  return Number(resolution.slice(0, -1)) <= MAX_RESOLUTION
}

export function canDownload (media: Media, options: DownloadOptions): boolean {
  if (!options || !['one', 'range', 'all'].includes(options.scope)) return false
  if (!['av', 'audio', 'video'].includes(options.format)) return false
  if (!['none', 'embed', 'file'].includes(options.subtitles)) return false
  if (!Array.isArray(options.resolutions) || !options.resolutions.every(isValidResolution)) return false
  if (!AUDIO_FORMATS.includes(options.audioFormat)) return false
  if (!Array.isArray(options.languages) || !options.languages.every(value => LANGUAGES.some(language => language.label === value))) return false
  if (typeof options.autoSubtitles !== 'boolean') return false
  if (!Array.isArray(options.range) || options.range.length !== 2) return false
  if (options.format !== 'audio' && options.resolutions.length === 0) return false
  if (options.subtitles !== 'none' && options.languages.length === 0) return false
  if (options.format === 'audio' && options.subtitles === 'embed') return false
  if (media.kind === 'video') return true

  return getSelectedUrls(media, options).length > 0
}

function getOutputTemplate (options: DownloadOptions): string {
  const base = '%(title).180B [%(id)s]'

  if (options.format === 'audio') {
    const audio = options.audioFormat.replace(' · ', ' ')
    return `${base} [audio ${audio}].%(ext)s`
  }

  const height = Math.max(...options.resolutions.map(resolution => parseInt(resolution, 10)))
  const mode = options.format === 'video' ? 'sin audio' : 'video'

  return `${base} [${mode} ${height}p].%(ext)s`
}

// Shared by Electron and the command preview. All elements are individual arguments,
// not shell syntax. Multiple resolutions keep the original maximum-quality policy.
export function buildDownloadArgs (url: string, media: Media, options: DownloadOptions, context?: DownloadContext): string[] {
  if (!canDownload(media, options)) throw new Error('La configuración de descarga no es válida.')
  const args = [
    '--ignore-config',
    '--no-overwrites',
    '--no-post-overwrites',
    '--js-runtimes', YT_DLP_JS_RUNTIME
  ]

  if (context) {
    args.push(
      '--no-simulate',
      '-P', context.directory,
      '-o', getOutputTemplate(options),
      ...getBrowserSessionArgs(context.browser)
    )
  }

  if (options.format === 'audio') {
    const [format, quality] = options.audioFormat.split(' · ')
    args.push('-f', 'ba/b', '-x', '--audio-format', format!)
    if (quality) args.push('--audio-quality', quality)
  } else {
    const heights = options.resolutions.map(resolution => parseInt(resolution, 10))
    const height = Math.max(...heights)
    const video = `bv*[height<=${height}]`
    const selector = options.format === 'av' ? `${video}+ba/b[height<=${height}]` : `bv[height<=${height}]`
    args.push('-f', selector)
  }

  args.push('--no-playlist')

  if (options.subtitles !== 'none') {
    args.push('--write-subs')
    if (options.autoSubtitles) args.push('--write-auto-subs')
    const codes = LANGUAGES.filter(language => options.languages.includes(language.label))
      .map(language => language.code)
    args.push('--sub-langs', codes.join(','))
    if (options.subtitles === 'embed') args.push('--embed-subs')
  }

  args.push('--', ...(media.kind === 'video' ? [url] : getSelectedUrls(media, options)))
  
  return args
}

function quoteArgument (value: string): string {
  if (/^[a-zA-Z0-9_./,:-]+$/.test(value)) return value
  return `'${value.replaceAll('\'', '\'\\\'\'')}'`
}

export function buildCommand (url: string, media: Media, options: DownloadOptions, context?: DownloadContext): string {
  if (!canDownload(media, options)) return 'Selecciona una configuración válida.'

  const args = buildDownloadArgs(url, media, options, context)
  const commandArgs = args.map(quoteArgument)

  if (context) {
    const directoryIndex = args.indexOf('-P') + 1
    commandArgs[directoryIndex] = quoteDirectory(context.directory, context.homeDirectory)
  }

  return ['yt-dlp', ...commandArgs].join(' ')
}

function quoteDirectory (directory: string, homeDirectory?: string): string {
  if (!homeDirectory || !homeDirectory.startsWith('/') || homeDirectory === '/') return quoteArgument(directory)
  if (directory === homeDirectory) return '"$HOME"'
  if (!directory.startsWith(`${homeDirectory}/`)) return quoteArgument(directory)

  const relativeDirectory = directory.slice(homeDirectory.length + 1)

  return `"$HOME"/${quoteArgument(relativeDirectory)}`
}
