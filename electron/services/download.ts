import { mkdir, stat } from 'node:fs/promises'
import { isAbsolute, relative, resolve, sep } from 'node:path'
import { buildDownloadArgs, getSelectedCount } from '../../src/services/download.ts'
import type { DownloadOptions } from '../../src/types/download.ts'
import type { Media } from '../../src/types/media.ts'
import type { DownloadResult } from '../../shared/ipc.ts'
import { createProgressReader, FILE_PREFIX, PROGRESS_PREFIX } from './progress.ts'
import { getBrowserSessionArgs } from './browser-session.ts'

export async function downloadMedia (
  url: string,
  media: Media,
  options: DownloadOptions,
  directory: string,
  signal: AbortSignal,
  browser: string | null,
  report: (percent: number, message: string) => void
): Promise<DownloadResult> {
  const { asyncSubprocess } = await import('@yt-dlx/kit')
  if (signal.aborted) throw new Error('Descarga cancelada.')
  const args = buildDownloadArgs(url, media, options)
  const total = getSelectedCount(media, options)
  await mkdir(directory, { recursive: true })
  const reader = createProgressReader(total, report)

  // TODO(yt-dlx): extend YtDlpDownloader.download with playlistItems,
  // audio conversion, subtitle flags, progressTemplate and finalFile events.
  // Its current wrapper accepts a format but not these flags; use the Kit's
  // subprocess utility directly, still without a shell or arbitrary IPC commands.
  const executionArgs = [
    '--newline', '--progress', '--no-simulate',
    '--progress-template', `download:${PROGRESS_PREFIX}%(progress._percent_str)s`,
    '--print', `after_move:${FILE_PREFIX}%(filepath)s`,
    '-P', directory,
    '-o', '%(title).180B [%(id)s].%(ext)s',
    ...getBrowserSessionArgs(browser),
    ...args
  ]

  report(0, 'Preparando descarga…')
  const result = await asyncSubprocess('yt-dlp', executionArgs, {
    signal,
    killProcessTree: true,
    onStdout: reader.push,
    onStderr: reader.pushStderr
  })
  if (signal.aborted) throw new Error('Descarga cancelada.')
  if (result.type === 'error') throw result.error

  const paths = reader.finish()
  const files: string[] = []
  for (const path of paths) {
    const absolutePath = resolve(directory, path)
    const difference = relative(directory, absolutePath)
    if (!difference || difference === '..' || difference.startsWith(`..${sep}`) || isAbsolute(difference)) continue
    const info = await stat(absolutePath).catch(() => null)
    if (info?.isFile() && info.size > 0) files.push(absolutePath)
  }

  if (signal.aborted) throw new Error('Descarga cancelada.')
  if (files.length < total) {
    throw new Error(`Se confirmaron ${files.length} de ${total} archivos. Revisa la carpeta de descargas; puede haber elementos no disponibles.`)
  }

  // TODO(yt-dlx): preserve the exact playlist snapshot by downloading each
  // captured entry URL, rather than resolving the selected positions again.
  // YouTube mixes can change between the analysis and the download.
  // TODO(yt-dlx): inspect requested_subtitles/after_move metadata to confirm every
  // requested subtitle track. yt-dlp can succeed even when a language is unavailable.
  return { files: [...new Set(files)], directory }
}
