import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getPalette } from '../electron/services/palette.ts'

test('prioritizes dominant colors', () => {
  const pixels = Uint8Array.from([
    255, 0, 0, 255,
    255, 0, 0, 255,
    0, 0, 255, 255
  ])
  
  assert.deepEqual(getPalette(pixels), [30, 260])
})

test('ignores grayscale and transparent pixels', () => {
  const pixels = Uint8Array.from([
    128, 128, 128, 255,
    0, 0, 255, 0
  ])

  assert.deepEqual(getPalette(pixels), [])
})

test('extracts a single dominant hue', () => {
  const pixels = Uint8Array.from([
    0, 255, 0, 255
  ])

  assert.deepEqual(getPalette(pixels), [140])
})
