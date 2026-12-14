import assert from 'node:assert/strict'
import test from 'node:test'
import { analyzeDemo } from '../src/services/demo.ts'
import { EXAMPLE_LINKS } from '../src/constants/demo.ts'

const [video, playlist, mix, vimeo] = EXAMPLE_LINKS

test('analyzes a demo video consistently', () => {
  const result = analyzeDemo(video.url)
  assert.equal(result.kind, 'video')
  assert.equal(result.site, 'YouTube')
  assert.equal(result.count, null)
  assert.deepEqual(result.items, [])
  assert.deepEqual(result, analyzeDemo(video.url))
  assert.equal(result.palette[0], result.hue)
})

test('playlist returns exactly the announced number of items', () => {
  const result = analyzeDemo(playlist.url)
  assert.equal(result.kind, 'playlist')
  assert.equal(result.items.length, result.count)
  assert.ok(result.items.length >= 8)
})

test('mix is open-ended with a preview of 25 items', () => {
  const result = analyzeDemo(mix.url)
  assert.equal(result.kind, 'mix')
  assert.equal(result.count, null)
  assert.equal(result.items.length, 25)
})

test('recognizes Vimeo', () => {
  assert.equal(analyzeDemo(vimeo.url).site, 'Vimeo')
})
