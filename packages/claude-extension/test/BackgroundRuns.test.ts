import { expect, test } from '@jest/globals'
import type { ClaudeChat } from '../src/parts/ChatHistory/ChatHistory.ts'
import type { ClaudeEntry, RunSnapshot } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { applyChatSnapshot } from '../src/parts/ApplyChatSnapshot/ApplyChatSnapshot.ts'
import { getRunningEntryId } from '../src/parts/GetRunningEntryId/GetRunningEntryId.ts'
import { renderHistoryItem } from '../src/parts/RenderHistoryItem/RenderHistoryItem.ts'
import { toItem } from '../src/parts/ToItem/ToItem.ts'

const entry = (id: string, status: ClaudeEntry['status']): ClaudeEntry => ({
  blocks: [],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  output: '',
  prompt: `Prompt ${id}`,
  rateLimit: null,
  status,
})

const snapshot = (id: string, status: RunSnapshot['status'], sessionId = ''): RunSnapshot => ({
  blocks: [],
  error: '',
  errorDetail: '',
  errorKind: '',
  id,
  messageId: '',
  model: '',
  output: 'Done',
  permission: null,
  plan: null,
  promptCache: null,
  promptId: '',
  question: null,
  rateLimit: null,
  sessionId,
  status,
  version: 3,
})

const chat = (entries: readonly ClaudeEntry[]): ClaudeChat => ({
  bookmarked: false,
  entries,
  id: 'chat-1',
  sessionId: '',
  updatedAt: 0,
})

test('finds the running turn of a chat', () => {
  expect(getRunningEntryId([])).toBe('')
  expect(getRunningEntryId([entry('run-1', 'completed'), entry('run-2', 'stopped')])).toBe('')
  expect(getRunningEntryId([entry('run-1', 'completed'), entry('run-2', 'running')])).toBe('run-2')
})

test('updates the turn of a chat in the history with the output of its run', () => {
  const updated = applyChatSnapshot(chat([entry('run-1', 'completed'), entry('run-2', 'running')]), snapshot('run-2', 'completed'))
  expect(updated.entries.map(({ output, status }) => ({ output, status }))).toStrictEqual([
    { output: '', status: 'completed' },
    { output: 'Done', status: 'completed' },
  ])
  expect(updated.sessionId).toBe('')
})

test('a forked chat in the history continues in the session that its run reports', () => {
  const forked: ClaudeChat = {
    ...chat([entry('run-1', 'running')]),
    forkSource: { messageId: 'message-1', sessionId: 'session-old' },
  }
  const updated = applyChatSnapshot(forked, snapshot('run-1', 'running', 'session-new'))
  expect(updated.sessionId).toBe('session-new')
  expect(updated.forkSource).toBeUndefined()
  expect(updated.entries[0].sessionId).toBe('session-new')
})

test('marks chats with a running turn in the session history', () => {
  const running = toItem({ chat: chat([entry('run-1', 'running')]), current: false }, 0)
  expect(running.running).toBe(true)
  expect(renderHistoryItem(running)).toMatchObject({
    node: {
      className: 'ClaudeMenuItem ClaudeHistoryItem ClaudeHistoryItemRunning',
      title: 'Prompt run-1 (running)',
    },
  })
  expect(JSON.stringify(renderHistoryItem(running))).toContain('ClaudeHistoryItemSpinner')

  const idle = toItem({ chat: chat([entry('run-1', 'stopped')]), current: false }, 0)
  expect(idle.running).toBe(false)
  expect(JSON.stringify(renderHistoryItem(idle))).not.toContain('ClaudeHistoryItemSpinner')
})
