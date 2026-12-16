import type { Media } from '../src/types/media.ts'
import type { DownloadOptions } from '../src/types/download.ts'
import type { Browser, BrowserSession } from './browser-session.ts'
import type { DownloadContext } from './yt-dlp.ts'

export const IPC = {
  downloadsPath: 'get-downloads-path',
  analyze: 'media:analyze',
  download: 'media:download',
  progress: 'media:progress',
  cancel: 'media:cancel',
  getBrowserSession: 'session:get',
  saveBrowserSession: 'session:save',
  getDefaultBrowser: 'session:default-browser',
  openDownloads: 'downloads:open'
} as const

export interface AnalysisResult {
  id: string
  url: string
  media: Media
  downloadContext: DownloadContext
}

export interface DownloadRequest {
  analysisId: string
  options: DownloadOptions
  jobId: string
}

export interface DownloadProgress {
  jobId: string
  percent: number
  message: string
}

export interface DownloadResult {
  files: string[]
  directory: string
}

export interface ElectronAPI {
  getDownloadsPath: () => Promise<string>
  analyze: (url: string) => Promise<AnalysisResult>
  download: (request: DownloadRequest) => Promise<DownloadResult>
  cancelDownload: (jobId: string) => Promise<void>
  onDownloadProgress: (callback: (progress: DownloadProgress) => void) => () => void
  getBrowserSession: () => Promise<BrowserSession>
  saveBrowserSession: (session: BrowserSession) => Promise<BrowserSession>
  getDefaultBrowser: () => Promise<Browser | null>
  openDownloads: () => Promise<void>
}
