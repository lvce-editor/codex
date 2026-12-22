import { expect, test } from '@jest/globals'
import type { ClaudeChat } from '../src/parts/ChatHistory/ChatHistory.ts'
import { addClosedChatId } from '../src/parts/AddClosedChatId/AddClosedChatId.ts'
import { maximumChats } from '../src/parts/ChatHistory/ChatHistory.ts'
import { getAdjacentChatId } from '../src/parts/GetAdjacentChatId/GetAdjacentChatId.ts'
import { getClosedChatToReopen } from '../src/parts/GetClosedChatToReopen/GetClosedChatToReopen.ts'

const chat = (id: string, updatedAt: number, bookmarked = false): ClaudeChat => ({
  bookmarked,
  entries: [
    {
      blocks: [],
      error: '',
      errorDetail: '',
      errorKind: '',
      id: `run-${id}`,
      output: '',
      prompt: id,
      rateLimit: null,
      status: 'completed',
    },
  ],
  id,
  sessionId: `session-${id}`,
  updatedAt,
})

const emptyChat: ClaudeChat = {
  bookmarked: false,
  entries: [],
  id: '',
  sessionId: '',
  updatedAt: 0,
}

test('remembers closed chats, closed last at the end', () => {
  expect(addClosedChatId([], 'chat-1')).toStrictEqual(['chat-1'])
  expect(addClosedChatId(['chat-1', 'chat-2'], 'chat-1')).toStrictEqual(['chat-2', 'chat-1'])
  expect(addClosedChatId(['chat-1'], '')).toStrictEqual(['chat-1'])
})

test('keeps only the latest closed chats', () => {
  const ids = Array.from({ length: maximumChats }, (_, index) => `chat-${index}`)
  const updated = addClosedChatId(ids, 'chat-new')
  expect(updated).toHaveLength(maximumChats)
  expect(updated[0]).toBe('chat-1')
  expect(updated.at(-1)).toBe('chat-new')
})

test('reopens the chat closed last that is still in the history', () => {
  const history = [chat('chat-1', 1), chat('chat-2', 2)]
  expect(getClosedChatToReopen(['chat-1', 'chat-2'], history, '')).toBe('chat-2')
  // A deleted chat is skipped.
  expect(getClosedChatToReopen(['chat-1', 'chat-9'], history, '')).toBe('chat-1')
  // The open chat is skipped.
  expect(getClosedChatToReopen(['chat-1', 'chat-2'], history, 'chat-2')).toBe('chat-1')
})

test('reopens nothing when no chat was closed', () => {
  expect(getClosedChatToReopen([], [chat('chat-1', 1)], '')).toBe('')
  expect(getClosedChatToReopen(['chat-1'], [], '')).toBe('')
})

test('next and previous session go through the chats newest first and wrap around', () => {
  const history = [chat('chat-1', 1), chat('chat-3', 3)]
  const current = chat('chat-2', 2)
  expect(getAdjacentChatId(history, current, 1)).toBe('chat-1')
  expect(getAdjacentChatId(history, current, -1)).toBe('chat-3')
  expect(getAdjacentChatId(history, chat('chat-1', 1), 1)).toBe('chat-3')
  expect(getAdjacentChatId([chat('chat-2', 2), chat('chat-3', 3)], chat('chat-1', 1), 1)).toBe('chat-3')
  expect(getAdjacentChatId([chat('chat-1', 1), chat('chat-2', 2)], chat('chat-3', 3), -1)).toBe('chat-1')
})

test('next session switches between two chats', () => {
  expect(getAdjacentChatId([chat('chat-1', 1)], chat('chat-2', 2), 1)).toBe('chat-1')
  expect(getAdjacentChatId([chat('chat-2', 2)], chat('chat-1', 1), 1)).toBe('chat-2')
})

test('bookmarked chats come first, like in the session history', () => {
  const history = [chat('chat-1', 1, true), chat('chat-3', 3)]
  expect(getAdjacentChatId(history, chat('chat-2', 2), 1)).toBe('chat-1')
  expect(getAdjacentChatId(history, chat('chat-2', 2), -1)).toBe('chat-3')
})

test('a new chat opens the first chat with next and the last with previous', () => {
  const history = [chat('chat-1', 1), chat('chat-2', 2)]
  expect(getAdjacentChatId(history, emptyChat, 1)).toBe('chat-2')
  expect(getAdjacentChatId(history, emptyChat, -1)).toBe('chat-1')
})

test('there is no next session without another chat', () => {
  expect(getAdjacentChatId([], emptyChat, 1)).toBe('')
  expect(getAdjacentChatId([], chat('chat-1', 1), 1)).toBe('')
  expect(getAdjacentChatId([], { ...chat('x', 1), id: '' }, -1)).toBe('')
})

test('an open chat without an id yet keeps its place', () => {
  const current = { ...chat('x', 5), id: '' }
  expect(getAdjacentChatId([chat('chat-1', 1), chat('chat-2', 2)], current, 1)).toBe('chat-2')
  expect(getAdjacentChatId([chat('chat-1', 1), chat('chat-2', 2)], current, -1)).toBe('chat-1')
})
