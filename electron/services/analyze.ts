import { getMedia, isCollectionUrl, isMixUrl, normalizeMediaUrl } from './metadata.ts'
import { YT_DLP_JS_RUNTIME } from '../../shared/yt-dlp.ts'
import type { RawMetadata } from '../types/metadata.ts'

export async function analyzeMedia (input: string, signal: AbortSignal) {
  const url = normalizeMediaUrl(input)
  const { asyncSubprocess, YtDlpDownloader } = await import('@yt-dlx/kit')

  let info: RawMetadata

  if (isCollectionUrl(url)) {
    // TODO(yt-dlx): incorporar el análisis de colecciones al adaptador.
    const args = [
      '--ignore-config',
      '--js-runtimes', YT_DLP_JS_RUNTIME,
      '--flat-playlist',
      '--yes-playlist',
      '--dump-single-json'
    ]

    if (isMixUrl(url)) args.push('--playlist-end', '25')

    args.push('--', url)

    const result = await asyncSubprocess('yt-dlp', args, {
      signal,
      killProcessTree: true
    })

    if (result.type === 'error') throw result.error

    info = JSON.parse(result.stdout)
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

  return { url, media: getMedia(info, url) }
}
