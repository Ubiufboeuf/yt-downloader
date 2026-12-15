import sharp from 'sharp'
import { getPalette } from './palette.ts'

const MAX_IMAGE_SIZE = 2 * 1024 * 1024
const THUMBNAIL_TIMEOUT = 2000

const THUMBNAIL_HOSTS = [
  'i.ytimg.com',
  'i1.ytimg.com',
  'i2.ytimg.com',
  'i3.ytimg.com',
  'i4.ytimg.com',
  'img.youtube.com',
  'i.vimeocdn.com'
]

export async function getThumbnailColors (thumbnail: string, signal: AbortSignal): Promise<number[]> {
  try {
    const url = new URL(thumbnail)

    if (url.protocol !== 'https:' || url.username || url.password || url.port) return []
    if (!THUMBNAIL_HOSTS.includes(url.hostname)) return []

    const response = await fetch(url, {
      signal: AbortSignal.any([
        signal,
        AbortSignal.timeout(THUMBNAIL_TIMEOUT)
      ]),
      credentials: 'omit',
      redirect: 'error'
    })

    if (!response.body) return []

    if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
      await response.body.cancel()
      return []
    }

    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let size = 0

    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      size += value.length

      if (size > MAX_IMAGE_SIZE) {
        await reader.cancel()
        return []
      }

      chunks.push(value)
    }

    const pixels = await sharp(Buffer.concat(chunks), {
      limitInputPixels: 16_000_000
    })
      .resize(48, 48, { fit: 'fill' })
      .toColourspace('srgb')
      .ensureAlpha()
      .raw()
      .toBuffer()

    return getPalette(pixels)
  } catch {
    return []
  }
}
