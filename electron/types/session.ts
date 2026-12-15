import type { Media } from '../../src/types/media.ts'

export interface AnalysisSession {
  id: string
  url: string
  media: Media
  browser: string | null
}

export interface DownloadJob {
  id: string
  controller: AbortController
}
