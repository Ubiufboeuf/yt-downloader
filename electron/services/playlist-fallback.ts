import type { RawMetadata } from '../types/metadata.ts'
import { isMixUrl } from './metadata.ts'

function getPlaylistFallbackUrl (value: string): string | undefined {
  const url = new URL(value)
  const list = url.searchParams.get('list')

  if (!/(^|\.)youtube\.com$/.test(url.hostname)) return
  if (url.pathname !== '/watch' || !url.searchParams.get('v') || !list || isMixUrl(value)) return

  const fallback = new URL('/watch', url.origin)
  fallback.searchParams.set('list', list)

  return fallback.href
}

export async function analyzeWithPlaylistFallback (url: string, signal: AbortSignal, readInfo: (url: string) => Promise<RawMetadata>) {
  const fallback = getPlaylistFallbackUrl(url)

  signal.throwIfAborted()

  try {
    const info = await readInfo(url)
    signal.throwIfAborted()

    if (!fallback || Array.isArray(info.entries)) return { url, info }
  } catch (error) {
    if (!fallback || signal.aborted) throw error
  }

  signal.throwIfAborted()

  const info = await readInfo(fallback)
  signal.throwIfAborted()

  if (!Array.isArray(info.entries)) throw new Error('El enlace no devolvió una playlist.')

  return { url: fallback, info }
}
