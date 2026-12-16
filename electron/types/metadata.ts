// The raw yt-dlp JSON is intentionally kept separate from the UI model.
export interface RawMetadata {
  id?: string
  title?: string
  extractor_key?: string
  extractor?: string
  uploader?: string
  channel?: string
  creator?: string
  thumbnail?: string
  thumbnails?: { url?: string }[]
  duration?: number
  view_count?: number
  upload_date?: string
  release_date?: string
  timestamp?: number
  webpage_url?: string
  url?: string
  ie_key?: string
  _type?: string
  entries?: (RawMetadata | null)[]
  availability?: string
  formats?: RawFormat[]
}

export interface RawFormat {
  height?: number
  vcodec?: string
  acodec?: string
  has_drm?: boolean
}
