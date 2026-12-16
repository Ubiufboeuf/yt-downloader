import assert from 'node:assert/strict'
import test from 'node:test'
import { analyzeWithPlaylistFallback } from '../electron/services/playlist-fallback.ts'

const original = 'https://www.youtube.com/watch?v=abc&list=PLabc&index=2'
const fallback = 'https://www.youtube.com/watch?list=PLabc'
const playlist = { title: 'Lista', entries: [{ title: 'Vídeo' }] }

test('keeps the original URL when playlist analysis succeeds', async () => {
  const result = await analyzeWithPlaylistFallback(original, new AbortController().signal, async url => {
    assert.equal(url, original)
    return playlist
  })

  assert.deepEqual(result, { url: original, info: playlist })
})

test('retries failed or single-video playlist analyses without the video ID', async () => {
  for (const fails of [true, false]) {
    const calls: string[] = []

    const result = await analyzeWithPlaylistFallback(original, new AbortController().signal, async url => {
      calls.push(url)
      if (url === fallback) return playlist
      if (fails) throw new Error('Redirected to Shorts')
      return { title: 'Short' }
    })

    assert.deepEqual(calls, [original, fallback])
    assert.deepEqual(result, { url: fallback, info: playlist })
  }
})

test('does not retry mixes, direct playlists, individual videos or other websites', async () => {
  const error = new Error('Analysis failed')
  const urls = [
    'https://www.youtube.com/watch?v=abc&list=RDabc',
    'https://www.youtube.com/playlist?list=PLabc',
    'https://www.youtube.com/watch?v=abc',
    'https://example.com/watch?v=abc&list=PLabc'
  ]

  for (const url of urls) {
    const calls: string[] = []

    await assert.rejects(analyzeWithPlaylistFallback(url, new AbortController().signal, async target => {
      calls.push(target)
      throw error
    }), error)

    assert.deepEqual(calls, [url])
  }
})

test('does not retry an aborted analysis', async () => {
  for (const fails of [true, false]) {
    const controller = new AbortController()
    const calls: string[] = []

    await assert.rejects(analyzeWithPlaylistFallback(original, controller.signal, async url => {
      calls.push(url)
      controller.abort()
      if (fails) throw new Error('Cancelled')
      return { title: 'Short' }
    }))

    assert.deepEqual(calls, [original])
  }
})

test('does not analyze a URL when the signal was already aborted', async () => {
  const controller = new AbortController()
  controller.abort()
  let called = false

  await assert.rejects(analyzeWithPlaylistFallback(original, controller.signal, async () => {
    called = true
    return playlist
  }))

  assert.equal(called, false)
})

test('rejects a single video returned by the fallback and never retries twice', async () => {
  const calls: string[] = []

  await assert.rejects(analyzeWithPlaylistFallback(original, new AbortController().signal, async url => {
    calls.push(url)
    return { title: 'Short' }
  }), /no devolvió una playlist/)

  assert.deepEqual(calls, [original, fallback])
})
