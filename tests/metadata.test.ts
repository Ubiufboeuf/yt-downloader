import assert from 'node:assert/strict'
import test from 'node:test'
import { formatDuration, getMedia, isCollectionUrl, isMixUrl, normalizeMediaUrl, validateUrl } from '../electron/services/metadata.ts'

const videoUrl = 'https://www.youtube.com/watch?v=abc'

test('normalizes actual yt-dlp fields without inventing metadata', () => {
  const media = getMedia({
    id: 'abc', title: 'Video real', uploader: 'Canal', extractor_key: 'Youtube',
    duration: 3661, upload_date: '20261214', thumbnail: 'https://example.com/thumbnail.jpg'
  }, videoUrl)
  assert.equal(media.kind, 'video')
  assert.equal(media.title, 'Video real')
  assert.equal(media.channel, 'Canal')
  assert.equal(media.duration, '1:01:01')
  assert.equal(media.date, '14 / 12 / 2026')
  assert.equal(media.views, '—')
  assert.equal(media.thumbnail, 'https://example.com/thumbnail.jpg')
})

test('keeps unavailable entries in position and detects a mix', () => {
  const raw = { title: 'Lista', entries: [{ title: 'Uno', duration: 80 }, null, { title: 'Tres' }] }
  const media = getMedia(raw, videoUrl + '&list=RDabc')
  assert.equal(media.kind, 'mix')
  assert.equal(media.count, null)
  assert.equal(media.items.length, 3)
  assert.equal(media.items[1]?.title, 'Elemento no disponible')
  assert.equal(media.items[2]?.title, 'Tres')
  assert.equal(getMedia(raw, videoUrl + '&list=PLabc').count, 3)
})

test('rejects non-web URLs and invalid metadata', () => {
  assert.throws(() => validateUrl('file:///etc/passwd'))
  assert.throws(() => validateUrl('--help'))
  assert.throws(() => validateUrl('https://user:pass@example.com'))
  assert.throws(() => getMedia({}, videoUrl))
  assert.throws(() => getMedia({ title: 'Empty', entries: [] }, videoUrl))
  assert.equal(getMedia({ title: 'Video', thumbnail: 'file:///tmp/a' }, videoUrl).thumbnail, undefined)
})

test('handles durations and collection URLs', () => {
  assert.equal(formatDuration(65.3), '1:05')
  assert.equal(formatDuration(0), '0:00')
  assert.equal(formatDuration(undefined), '—')
  assert.equal(formatDuration(-1), '—')
  assert.equal(isCollectionUrl('https://www.youtube.com/@test/videos'), true)
  assert.equal(isCollectionUrl(videoUrl), false)
  assert.equal(isMixUrl(videoUrl + '&list=RDabc'), true)
  assert.equal(isMixUrl('https://example.com/?list=RDabc'), false)
})

test('normalizes bare YouTube channels to the videos tab only', () => {
  assert.equal(normalizeMediaUrl('https://www.youtube.com/@test'), 'https://www.youtube.com/@test/videos')
  assert.equal(normalizeMediaUrl('https://www.youtube.com/channel/UCabc/'), 'https://www.youtube.com/channel/UCabc/videos')
  assert.equal(normalizeMediaUrl(videoUrl), videoUrl)
  assert.throws(() => getMedia({ title: 'Channel', entries: [{ _type: 'playlist' }] }, videoUrl))
})

test('captures canonical YouTube URLs and valid web URLs without losing positions', () => {
  const media = getMedia({
    title: 'Lista',
    extractor_key: 'YoutubeTab',
    entries: [
      { id: '1BOr7K0T26U', ie_key: 'Youtube', url: '1BOr7K0T26U' },
      null,
      { id: 'other', webpage_url: 'https://example.com/video' },
      { url: 'file:///tmp/test' }
    ]
  }, videoUrl + '&list=RDabc')

  assert.equal(media.items[0]?.id, '1BOr7K0T26U')
  assert.equal(media.items[0]?.url, 'https://www.youtube.com/watch?v=1BOr7K0T26U')
  assert.equal(media.items[1]?.url, undefined)
  assert.equal(media.items[2]?.url, 'https://example.com/video')
  assert.equal(media.items[3]?.url, undefined)
})

test('excludes unavailable YouTube entries without losing their positions', () => {
  const media = getMedia({
    title: 'Lista',
    extractor_key: 'YoutubeTab',
    entries: [
      { id: 'aaaaaaaaaaa', title: '[Deleted video]' },
      { id: 'bbbbbbbbbbb', title: '[Private video]' },
      { id: 'ccccccccccc', title: 'Video privado accesible', availability: 'private' },
      { id: 'ddddddddddd', title: 'Video público' }
    ]
  }, videoUrl + '&list=PLabc')

  assert.equal(media.count, 4)
  assert.equal(media.items[0]?.url, undefined)
  assert.equal(media.items[1]?.url, undefined)
  assert.ok(media.items[2]?.url)
  assert.ok(media.items[3]?.url)
})

test('detects unique video heights and separates video-only formats', () => {
  const media = getMedia({
    title: 'Video',
    formats: [
      { height: 1080, vcodec: 'vp9', acodec: 'none' },
      { height: 1080, vcodec: 'av1', acodec: 'none' },
      { height: 720, vcodec: 'h264', acodec: 'aac' },
      { height: 240, vcodec: 'vp9', acodec: 'none' },
      { height: 144, vcodec: 'none', acodec: 'opus' },
      { height: 2160, vcodec: 'av1', has_drm: true },
      { height: 0, vcodec: 'vp9' },
      { height: 540, vcodec: 'images' }
    ]
  }, videoUrl)

  assert.deepEqual(media.availableResolutions, {
    av: ['1080p', '720p', '240p'],
    video: ['1080p', '240p']
  })
})

test('does not invent resolutions for incomplete metadata or collections', () => {
  assert.equal(getMedia({ title: 'Video' }, videoUrl).availableResolutions, undefined)
  assert.equal(getMedia({ title: 'Video', formats: [{ vcodec: 'vp9' }] }, videoUrl).availableResolutions, undefined)
  assert.equal(getMedia({ title: 'Lista', entries: [{ title: 'Uno' }] }, videoUrl + '&list=PLabc').availableResolutions, undefined)
})
