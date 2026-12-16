export const YT_DLP_JS_RUNTIME = 'node'

export interface DownloadContext {
  browser: string | null
  directory: string
  homeDirectory?: string
}

export function getBrowserSessionArgs (browser: string | null): string[] {
  if (!browser) return []

  return ['--cookies-from-browser', browser]
}
