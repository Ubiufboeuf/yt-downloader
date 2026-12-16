import assert from 'node:assert/strict'
import test from 'node:test'
import { DEFAULT_DOWNLOAD_OPTIONS } from '../src/constants/download.ts'
import { analyzeDemo } from './fixtures/demo.ts'
import { buildCommand, buildDownloadArgs, canDownload, getSelectedCount, isRangeValid } from '../src/services/download.ts'
import type { DownloadOptions } from '../src/types/download.ts'

const video = analyzeDemo('https://youtube.com/watch?v=abc')
const playlist = analyzeDemo('https://youtube.com/playlist?list=abc')
const mix = analyzeDemo('https://youtube.com/watch?v=abc&list=RDabc')

function options (changes: Partial<DownloadOptions> = {}): DownloadOptions {
  return { ...DEFAULT_DOWNLOAD_OPTIONS, ...changes }
}

test('counts selection by scope', () => {
  assert.equal(getSelectedCount(video, options()), 1)
  assert.equal(getSelectedCount(playlist, options()), playlist.count)
  assert.equal(getSelectedCount(playlist, options({ scope: 'one', pick: 3 })), 1)
  assert.equal(getSelectedCount(playlist, options({ scope: 'range', range: [2, 5] })), 4)
})

test('rejects invalid and fractional playlist ranges', () => {
  assert.equal(isRangeValid(playlist, options({ range: [2, 1] })), false)
  assert.equal(isRangeValid(playlist, options({ range: [0, 2] })), false)
  assert.equal(isRangeValid(playlist, options({ range: [1.5, 3] })), false)
  assert.equal(isRangeValid(playlist, options({ range: [1, 1000] })), false)
  assert.equal(isRangeValid(playlist, options({ range: [1, 2] })), true)
})

test('requires a range or individual selection for infinite mixes', () => {
  assert.equal(canDownload(mix, options()), false)
  assert.equal(canDownload(mix, options({ scope: 'range', range: [1, 100] })), false)
  assert.equal(canDownload(mix, options({ scope: 'one', pick: 0 })), false)
})

test('validates formats and subtitle settings', () => {
  assert.equal(canDownload(video, options()), true)
  assert.equal(canDownload(video, options({ resolutions: [] })), false)
  assert.equal(canDownload(video, options({ format: 'audio', resolutions: [] })), true)
  assert.equal(canDownload(video, options({ format: 'audio', subtitles: 'embed' })), false)
  assert.equal(canDownload(video, options({ subtitles: 'file', languages: [] })), false)
})

test('builds video and audio commands', () => {
  const url = 'https://example.com/video'
  const videoCommand = buildCommand(url, video, options({ resolutions: ['480p', '1080p'] }))
  assert.match(videoCommand, /height<=1080/)
  assert.match(videoCommand, /--no-playlist/)
  const audioCommand = buildCommand(url, video, options({ format: 'audio', audioFormat: 'mp3 · 320k' }))
  assert.match(audioCommand, /--audio-format mp3 --audio-quality 320k/)
})

test('selects video-only streams for the no-audio format', () => {
  const command = buildCommand('https://example.com/video', video, options({ format: 'video' }))
  assert.match(command, /-f 'bv\[height<=1080\]'/)
})

test('uses a range, valid language codes and both subtitle sources', () => {
  const command = buildCommand('https://example.com/list', playlist, options({
    scope: 'range', range: [2, 4], subtitles: 'embed',
    languages: ['Español', '日本語'], autoSubtitles: true
  }))
  assert.match(command, /--no-playlist/)
  assert.ok(command.endsWith('-- https://example.com/video/2 https://example.com/video/3 https://example.com/video/4'))
  assert.match(command, /--write-subs --write-auto-subs --sub-langs es,ja --embed-subs/)
})

test('quotes a URL with shell-sensitive characters for display', () => {
  const command = buildCommand('https://example.com/?x=\'$(test)\'', video, options())
  assert.ok(command.endsWith('-- \'https://example.com/?x=\'\\\'\'$(test)\'\\\'\'\''))
})

test('rejects forged or out-of-preview selections and unknown formats', () => {
  assert.equal(canDownload(mix, options({ scope: 'one', pick: 26 })), false)
  assert.equal(canDownload(video, options({ resolutions: ['9999p'] })), false)
  assert.equal(canDownload(video, options({ audioFormat: '--exec' })), false)
  assert.equal(canDownload(video, options({ languages: ['unknown'] })), false)
})

test('downloads captured mix URLs instead of remote positions', () => {
  const args = buildDownloadArgs(
    'https://youtube.com/watch?v=abc&list=RDabc',
    mix,
    options({ scope: 'range', range: [2, 4] })
  )

  assert.deepEqual(args.slice(args.indexOf('--') + 1), mix.items.slice(1, 4).map(item => item.url))
  assert.ok(args.includes('--no-playlist'))
  assert.ok(!args.includes('-I'))
})

test('skips unavailable entries and deduplicates repeated URLs', () => {
  const repeated = {
    ...playlist,
    items: [
      playlist.items[0]!,
      playlist.items[0]!,
      { ...playlist.items[1]!, url: undefined }
    ],
    count: 3
  }

  assert.equal(canDownload(repeated, options({ scope: 'one', pick: 3 })), false)
  assert.equal(canDownload(repeated, options()), true)
  assert.equal(getSelectedCount(repeated, options()), 1)
  assert.equal(getSelectedCount(repeated, options({ scope: 'range', range: [1, 2] })), 1)
  assert.equal(canDownload(repeated, options({ scope: 'range', range: [3, 3] })), false)

  const args = buildDownloadArgs('https://example.com/list', repeated, options())

  assert.deepEqual(args.slice(args.indexOf('--') + 1), [playlist.items[0]!.url])
})

test('includes the browser session and destination in the equivalent command', () => {
  const command = buildCommand(
    'https://www.youtube.com/watch?v=abc',
    video,
    options(),
    {
      browser: 'brave:Profile 1',
      directory: '/home/user/Mis descargas'
    }
  )

  assert.ok(command.includes('--cookies-from-browser \'brave:Profile 1\''))
  assert.ok(command.includes('-P \'/home/user/Mis descargas\''))
  assert.ok(command.includes('-o \'%(title).180B [%(id)s] [video 1080p].%(ext)s\''))
  assert.ok(command.endsWith('-- \'https://www.youtube.com/watch?v=abc\''))
})

test('uses HOME only for download paths inside the home directory', () => {
  const url = 'https://example.com/video'
  const context = {
    browser: null,
    directory: '/home/user/Mis descargas',
    homeDirectory: '/home/user'
  }

  assert.ok(buildCommand(url, video, options(), context).includes('-P "$HOME"/\'Mis descargas\''))
  assert.ok(buildCommand(url, video, options(), { ...context, directory: '/home/user' }).includes('-P "$HOME" '))
  assert.ok(buildCommand(url, video, options(), { ...context, directory: '/home/user2/Downloads' }).includes('-P /home/user2/Downloads '))
  assert.ok(buildCommand(url, video, options(), { ...context, directory: '/mnt/disco/Mis descargas' }).includes('-P \'/mnt/disco/Mis descargas\''))

  assert.equal(buildDownloadArgs(url, video, options(), context).includes(context.directory), true)
})

test('keeps distinct output names for download modes and qualities', () => {
  const url = 'https://example.com/video'
  const context = { browser: null, directory: '/tmp/downloads' }

  const variants = [
    options(),
    options({ format: 'video' }),
    options({ format: 'audio', audioFormat: 'mp3 · 320k' }),
    options({ format: 'audio', audioFormat: 'opus · 160k' }),
    options({ resolutions: ['720p'] })
  ]

  const templates = variants.map(variant => {
    const args = buildDownloadArgs(url, video, variant, context)

    assert.ok(args.includes('--no-overwrites'))
    assert.ok(args.includes('--no-post-overwrites'))

    return args[args.indexOf('-o') + 1]
  })

  assert.equal(new Set(templates).size, variants.length)
})

test('accepts low and custom resolutions but rejects invalid heights', () => {
  for (const resolution of ['144p', '240p', '540p', '900p', '4320p']) {
    const selected = options({ resolutions: [resolution] })

    assert.equal(canDownload(video, selected), true)
    assert.ok(buildCommand('https://example.com/video', video, selected).includes(`height<=${parseInt(resolution, 10)}`))
  }

  for (const resolution of ['0p', '-1p', '1.5p', '1080', '8193p', '720p+ba', '720p\n']) {
    assert.equal(canDownload(video, options({ resolutions: [resolution] })), false)
  }
})
