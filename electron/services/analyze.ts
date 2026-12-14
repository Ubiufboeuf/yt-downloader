import { getMedia, isCollectionUrl, isMixUrl, normalizeMediaUrl } from './metadata.ts'
import type { RawMetadata } from '../types/metadata.ts'

export async function analyzeMedia(input: string, signal: AbortSignal) {
  const url = normalizeMediaUrl(input)
  const { asyncSubprocess, YtDlpDownloader } = await import('@yt-dlx/kit')
  let info: RawMetadata

  if (isCollectionUrl(url)) {
    // TODO(yt-dlx): expose flatPlaylist, playlistEnd and ignoreConfig in getInfo.
    // Flat metadata avoids resolving every video's streams just to display the list.
    const args = ['--ignore-config', '--flat-playlist', '--yes-playlist', '--dump-single-json']
    if (isMixUrl(url)) args.push('--playlist-end', '25')
    args.push('--', url)
    const result = await asyncSubprocess('yt-dlp', args, { signal })
    if (result.type === 'error') throw result.error
    info = JSON.parse(result.stdout)
  } else {
    // keepItPure preserves extractor, entries and thumbnail fields lost by normalization.
    const adapter = new YtDlpDownloader()
    info = await adapter.getInfo(url, { keepItPure: true, signal }) as RawMetadata
  }

  if (signal.aborted) throw new Error('Análisis cancelado.')
  return { url, media: getMedia(info, url) }
}
