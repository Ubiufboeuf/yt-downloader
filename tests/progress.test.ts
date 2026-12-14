import assert from 'node:assert/strict'
import test from 'node:test'
import { createProgressReader, FILE_PREFIX, PROGRESS_PREFIX } from '../electron/services/progress.ts'

test('handles split output, stderr progress and final file events', () => {
  const updates: number[] = []
  const reader = createProgressReader(2, percent => updates.push(percent))
  reader.pushStderr(PROGRESS_PREFIX + '5')
  reader.pushStderr('0%\r\n')
  reader.push(FILE_PREFIX + '/tmp/one.mp4\n')
  reader.pushStderr(PROGRESS_PREFIX + '100%\n')
  reader.push(FILE_PREFIX + '/tmp/two.mp4')
  assert.deepEqual(reader.finish(), ['/tmp/one.mp4', '/tmp/two.mp4'])
  assert.equal(updates[0], 23.75)
  assert.equal(updates[1], 50)
  assert.equal(updates.at(-1), 99)
  assert.ok(updates.every(percent => percent < 100))
})

test('ignores unrelated output and unknown percentages', () => {
  const updates: number[] = []
  const reader = createProgressReader(1, percent => updates.push(percent))
  reader.push('WARNING: message\n' + PROGRESS_PREFIX + 'N/A\n')
  assert.deepEqual(reader.finish(), [])
  assert.deepEqual(updates, [])
})
