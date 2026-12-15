// yt-dlp may split a line between stdout chunks. Do not parse individual chunks.
export const PROGRESS_PREFIX = 'DESCARGAR_PROGRESS:'
export const FILE_PREFIX = 'DESCARGAR_FILE:'

export function createProgressReader (total: number, report: (percent: number, message: string) => void) {
  let stdoutBuffer = ''
  let stderrBuffer = ''
  let currentPercent = 0
  const files: string[] = []

  function readLine (line: string) {
    if (line.startsWith(FILE_PREFIX)) {
      const path = line.slice(FILE_PREFIX.length).trim()
      if (path) files.push(path)
      currentPercent = 0
    } else if (line.startsWith(PROGRESS_PREFIX)) {
      const value = parseFloat(line.slice(PROGRESS_PREFIX.length).trim())
      if (!Number.isFinite(value)) return
      // A video can have separate audio and video streams. Progress is an estimate
      // until the after_move event confirms the final file, including postprocessing.
      currentPercent = Math.max(currentPercent, Math.min(95, value * 0.95))
    } else {
      return
    }
    const percent = Math.min(99, (files.length * 100 + currentPercent) / total)
    report(percent, `Procesando ${Math.min(files.length + 1, total)} de ${total}`)
  }

  function readChunk (buffer: string, chunk: string): string {
    const lines = (buffer + chunk).split(/[\r\n]+/)
    const remaining = lines.pop() ?? ''
    for (const line of lines) readLine(line)
    return remaining
  }

  function push (chunk: string) {
    stdoutBuffer = readChunk(stdoutBuffer, chunk)
  }

  function pushStderr (chunk: string) {
    stderrBuffer = readChunk(stderrBuffer, chunk)
  }

  function finish () {
    if (stdoutBuffer) readLine(stdoutBuffer)
    if (stderrBuffer) readLine(stderrBuffer)
    stdoutBuffer = ''
    stderrBuffer = ''
    return files
  }

  return { push, pushStderr, finish }
}
