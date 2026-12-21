import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { getEntryErrorCopyText } from '../src/parts/GetEntryErrorCopyText/GetEntryErrorCopyText.ts'
import { getEntryErrorHint } from '../src/parts/GetEntryErrorHint/GetEntryErrorHint.ts'
import { getEntryErrorMessage } from '../src/parts/GetEntryErrorMessage/GetEntryErrorMessage.ts'
import { hasEntryErrorRow } from '../src/parts/HasEntryErrorRow/HasEntryErrorRow.ts'

const apiMessage = 'API Error: 529 Overloaded. The API is temporarily overloaded; please try again.'

const failed = (overrides: Partial<ClaudeEntry> = {}): ClaudeEntry => ({
  blocks: [],
  error: 'Claude is overloaded right now. Try again in a moment.',
  errorDetail: apiMessage,
  errorKind: 'overloaded',
  id: 'run-1',
  output: '',
  prompt: 'Hello',
  rateLimit: null,
  status: 'failed',
  ...overrides,
})

test('the headline of an API error is the message of the CLI', () => {
  expect(getEntryErrorMessage(failed(), null)).toBe(apiMessage)
  expect(getEntryErrorMessage(failed({ error: 'Credit balance is too low', errorDetail: '', errorKind: 'unknown' }), null)).toBe(
    'Credit balance is too low',
  )
})

test('the headline of an error without a CLI message is the error', () => {
  expect(getEntryErrorMessage(failed({ errorDetail: '' }), null)).toBe('Claude is overloaded right now. Try again in a moment.')
  const malformed = failed({ error: 'Output could not be read.', errorDetail: 'Received 2 line(s).', errorKind: 'malformedOutput' })
  expect(getEntryErrorMessage(malformed, null)).toBe('Output could not be read.')
})

test('an overloaded API has no hint, a login or billing error keeps its friendly text', () => {
  expect(getEntryErrorHint(failed())).toBe('')
  const notLoggedIn = failed({ error: 'Run "claude auth login".', errorDetail: 'Not logged in · Please run /login', errorKind: 'notLoggedIn' })
  expect(getEntryErrorHint(notLoggedIn)).toBe('Run "claude auth login".')
  const billing = failed({ error: 'Check your plan.', errorDetail: 'Credit balance is too low', errorKind: 'billing' })
  expect(getEntryErrorHint(billing)).toBe('Check your plan.')
  expect(getEntryErrorHint({ ...billing, errorDetail: '' })).toBe('')
})

test('Copy copies the message of the CLI, without the friendly text', () => {
  expect(getEntryErrorCopyText(failed(), null)).toBe(apiMessage)
  const notLoggedIn = failed({ error: 'Run "claude auth login".', errorDetail: 'Not logged in · Please run /login', errorKind: 'notLoggedIn' })
  expect(getEntryErrorCopyText(notLoggedIn, null)).toBe('Not logged in · Please run /login')
})

test('Copy copies the technical detail of other errors with the message', () => {
  const malformed = failed({ error: 'Output could not be read.', errorDetail: 'Received 2 line(s).', errorKind: 'malformedOutput' })
  expect(getEntryErrorCopyText(malformed, null)).toBe('Output could not be read.\nReceived 2 line(s).')
})

test('a crash shows a banner rather than an error row', () => {
  expect(hasEntryErrorRow(failed())).toBe(true)
  expect(hasEntryErrorRow(failed({ errorKind: 'exitCode' }))).toBe(false)
  expect(hasEntryErrorRow(failed({ error: '', errorDetail: '', errorKind: '', status: 'completed' }))).toBe(false)
})
