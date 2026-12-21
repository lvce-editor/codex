import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { getBackgroundAgentCount } from '../src/parts/GetBackgroundAgentCount/GetBackgroundAgentCount.ts'

const entry = (id: string, status: ClaudeEntry['status'], backgroundAgentIds?: readonly string[]): ClaudeEntry => ({
  ...(backgroundAgentIds && { backgroundAgentIds }),
  blocks: [],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt: 'Count lines',
  rateLimit: null,
  status,
})

test('counts the background agents of the running turn', () => {
  expect(getBackgroundAgentCount([entry('run-1', 'running', ['agent-1', 'agent-2'])])).toBe(2)
})

test('counts nothing when no turn is running, even if a finished turn still lists agents', () => {
  expect(getBackgroundAgentCount([entry('run-1', 'completed', ['agent-1'])])).toBe(0)
})

test('counts only the running turn of a chat', () => {
  expect(getBackgroundAgentCount([entry('run-1', 'completed', ['agent-1']), entry('run-2', 'running', ['agent-2'])])).toBe(1)
})

test('counts nothing for entries saved before the agents pill', () => {
  expect(getBackgroundAgentCount([entry('run-1', 'running')])).toBe(0)
  expect(getBackgroundAgentCount([])).toBe(0)
})
