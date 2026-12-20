import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { canRetryEntry } from '../src/parts/CanRetryEntry/CanRetryEntry.ts'

const createEntry = (status: ClaudeEntry['status']): ClaudeEntry => ({
  blocks: [],
  error: '',
  errorDetail: '',
  errorKind: '',
  id: 'run-1',
  output: '',
  prompt: 'Hi',
  rateLimit: null,
  status,
})

test('allows a failed turn to be tried again', () => {
  expect(canRetryEntry(createEntry('failed'))).toBe(true)
})

test('does not offer Try again for successful, stopped or running turns', () => {
  expect(canRetryEntry(createEntry('completed'))).toBe(false)
  expect(canRetryEntry(createEntry('stopped'))).toBe(false)
  expect(canRetryEntry(createEntry('running'))).toBe(false)
})
