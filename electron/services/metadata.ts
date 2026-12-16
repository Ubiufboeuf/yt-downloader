import type { Media, MediaKind } from '../../src/types/media.ts'
import type { RawMetadata } from '../types/metadata.ts'
import { MAX_RESOLUTION } from '../../src/constants/download.ts'

export function validateUrl (value: string): string {
  if (typeof value !== 'string' || value.length > 8192) throw new Error('Enlace no válido.')
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    throw new Error('Introduce un enlace HTTP o HTTPS válido.')
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Introduce un enlace HTTP o HTTPS sin credenciales.')
  }
  return url.href
}

// A bare YouTube channel may return nested tabs rather than a list of videos.
// The Videos tab matches the existing flat selection UI.
export function normalizeMediaUrl (input: string): string {
  const url = new URL(validateUrl(input))
  const isYoutube = /(^|\.)youtube\.com$/.test(url.hostname)
  const isChannel = /^\/(?:@[^/]+|(?:channel|c|user)\/[^/]+)\/?$/.test(url.pathname)
  if (isYoutube && isChannel) url.pathname = `${url.pathname.replace(/\/$/, '')}/videos`
  return url.href
}

export function isMixUrl (value: string): boolean {
  const url = new URL(value)
  const youtube = /(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname)
  return youtube && (url.searchParams.get('list') ?? '').startsWith('RD')
}

export function isCollectionUrl (value: string): boolean {
  const url = new URL(value)
  return url.searchParams.has('list') || /\/(@[^/]+|channel|c|user|playlist|playlists|sets|album)(\/|$)/i.test(url.pathname)
}

function getHue (value: string): number {
  // A stable fallback color; actual thumbnail color extraction is a future improvement.
  let hash = 0
  for (const character of value) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  return hash % 360
}

export function formatDuration (seconds?: number): string {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) return '—'
  const total = Math.floor(seconds)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor(total / 60) % 60
  const rest = String(total % 60).padStart(2, '0')
  if (hours) return `${hours}:${String(minutes).padStart(2, '0')}:${rest}`
  return `${minutes}:${rest}`
}

function formatDate (info: RawMetadata): string {
  const date = info.upload_date ?? info.release_date
  if (date && /^\d{8}$/.test(date)) return `${date.slice(6)} / ${date.slice(4, 6)} / ${date.slice(0, 4)}`
  if (typeof info.timestamp === 'number' && Number.isFinite(info.timestamp)) {
    const timestamp = new Date(info.timestamp * 1000)
    if (!Number.isNaN(timestamp.getTime())) return timestamp.toLocaleDateString('es-UY')
  }
  return '—'
}

function getThumbnail (info: RawMetadata): string | undefined {
  const thumbnails = info.thumbnails ?? []
  const candidate = info.thumbnail ?? thumbnails.at(-1)?.url
  if (!candidate) return undefined
  try { return validateUrl(candidate) } catch { return undefined }
}

function getItemUrl (entry: RawMetadata | null, collection: RawMetadata): string | undefined {
  if (!entry) return undefined

  const title = entry.title?.trim()

  if (title === '[Deleted video]' || title === '[Private video]') {
    return undefined
  }

  const extractor = entry.ie_key ?? entry.extractor_key ?? entry.extractor
  const youtube = extractor?.toLowerCase() === 'youtube'
    || (!extractor && collection.extractor_key === 'YoutubeTab')

  if (youtube && entry.id && /^[a-zA-Z0-9_-]{11}$/.test(entry.id)) {
    return `https://www.youtube.com/watch?v=${entry.id}`
  }

  const candidate = entry.webpage_url ?? entry.url
  if (!candidate) return undefined

  try {
    return validateUrl(candidate)
  } catch {
    return undefined
  }
}

function getAvailableResolutions (info: RawMetadata): Media['availableResolutions'] {
  if (!Array.isArray(info.formats)) return undefined

  const av = new Set<number>()
  const video = new Set<number>()

  for (const format of info.formats) {
    if (!format || format.has_drm === true) continue
    const { height, vcodec, acodec } = format

    if (typeof height !== 'number' || !Number.isInteger(height)) continue
    if (height < 1 || height > MAX_RESOLUTION) continue
    if (!vcodec || vcodec === 'none' || vcodec === 'images') continue

    av.add(height)
    if (acodec === 'none') video.add(height)
  }

  if (!av.size) return undefined

  const sort = (heights: Set<number>) => [...heights]
    .sort((a, b) => b - a)
    .map(height => `${height}p`)

  return { av: sort(av), video: sort(video) }
}

export function getMedia (info: RawMetadata, url: string): Media {
  if (!info || typeof info !== 'object' || (!info.title && !Array.isArray(info.entries))) {
    throw new Error('yt-dlp no devolvió metadatos válidos.')
  }
  const collection = Array.isArray(info.entries)
  let kind: MediaKind = collection ? 'playlist' : 'video'
  if (collection && isMixUrl(url)) kind = 'mix'
  const hue = getHue(info.id ?? url)
  const entries = collection ? info.entries ?? [] : []
  // TODO(yt-dlx): support a recursive collection tree (channel tabs, nested playlists).
  if (entries.some(entry => entry?._type === 'playlist' || Array.isArray(entry?.entries))) {
    throw new Error('La colección contiene otras colecciones. Abre directamente una playlist o la pestaña de vídeos.')
  }
  if (collection && !entries.length) throw new Error('La colección no contiene elementos disponibles.')

  const items = entries.map((entry, index) => ({
    id: entry?.id,
    url: getItemUrl(entry, info),
    title: entry?.title ?? 'Elemento no disponible',
    duration: formatDuration(entry?.duration),
    hue: getHue(entry?.id ?? `${url}:${index}`),
    thumbnail: entry ? getThumbnail(entry) : undefined
  }))

  return {
    kind,
    site: info.extractor_key ?? info.extractor ?? new URL(url).hostname,
    title: info.title ?? 'Colección',
    channel: info.channel ?? info.uploader ?? info.creator ?? '—',
    duration: formatDuration(info.duration),
    views: typeof info.view_count === 'number' ? info.view_count.toLocaleString('es-UY') : '—',
    date: formatDate(info),
    hue,
    palette: [hue, (hue + 40) % 360, (hue + 320) % 360, (hue + 180) % 360],
    thumbnail: getThumbnail(info) ?? items[0]?.thumbnail,
    count: kind === 'playlist' ? items.length : null,
    items,
    availableResolutions: collection ? undefined : getAvailableResolutions(info)
  }
}
