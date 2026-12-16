import { getMedia, isCollectionUrl, isMixUrl, normalizeMediaUrl } from './metadata.ts'
import { YT_DLP_JS_RUNTIME, getBrowserSessionArgs } from '../../shared/yt-dlp.ts'
import type { RawMetadata } from '../types/metadata.ts'
import { getThumbnailColors } from './thumbnail-colors.ts'
import { analyzeWithPlaylistFallback } from './playlist-fallback.ts'

export async function analyzeMedia (input: string, signal: AbortSignal, browser: string | null) {
  let url = normalizeMediaUrl(input)
  const { asyncSubprocess, YtDlpDownloader } = await import('@yt-dlx/kit')

  const isCollection = isCollectionUrl(url)

  let info: RawMetadata

  if (isCollection || browser) {
    // TODO(yt-dlx): incorporar colecciones y sesiones al adaptador.
    const args = [
      '--ignore-config',
      '--js-runtimes', YT_DLP_JS_RUNTIME,
      '--dump-single-json',
      ...getBrowserSessionArgs(browser)
    ]

    if (isCollection) {
      args.push('--flat-playlist', '--yes-playlist')

      if (isMixUrl(url)) {
        args.push('--playlist-end', '25')
      }
    } else {
      args.push('--no-playlist')
    }

    const result = await analyzeWithPlaylistFallback(url, signal, async target => {
      const response = await asyncSubprocess('yt-dlp', [...args, '--', target], {
        signal,
        killProcessTree: true
      })

      if (response.type === 'error') throw response.error

      return JSON.parse(response.stdout) as RawMetadata
    })

    url = result.url
    info = result.info
  } else {
    const adapter = new YtDlpDownloader()

    info = await adapter.getInfo(url, {
      keepItPure: true,
      ignoreConfig: true,
      jsRuntime: YT_DLP_JS_RUNTIME,
      killProcessTree: true,
      signal
    }) as RawMetadata
  }

  if (signal.aborted) throw new Error('Análisis cancelado.')

  const media = getMedia(info, url)

  if (media.thumbnail) {
    const palette = await getThumbnailColors(media.thumbnail, signal)

    if (palette.length > 0) {
      media.hue = palette[0]
      media.palette = palette
    }
  }

  if (signal.aborted) throw new Error('Análisis cancelado.')

  return { url, media }
}
