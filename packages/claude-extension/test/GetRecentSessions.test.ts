import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { type ClaudeChat, hourMs, minuteMs } from '../src/parts/ChatHistory/ChatHistory.ts'
import { getRecentSessions, maximumRecentSessions } from '../src/parts/GetRecentSessions/GetRecentSessions.ts'

const entry = (prompt: string): ClaudeEntry => ({
  blocks: [],
  error: '',
  errorDetail: '',
  errorKind: '',
  id: `run-${prompt}`,
  output: '',
  prompt,
  rateLimit: null,
  status: 'completed',
})

const chat = (id: string, updatedAt: number, bookmarked = false): ClaudeChat => ({
  bookmarked,
  entries: [entry(id)],
  id,
  sessionId: `session-${id}`,
  updatedAt,
})

const savedSession = (sessionId: string, title: string, updatedAt: number): ClaudeChat => ({
  bookmarked: false,
  entries: [],
  id: `session:${sessionId}`,
  sessionId,
  title,
  updatedAt,
})

const emptyChat: ClaudeChat = {
  bookmarked: false,
  entries: [],
  id: '',
  sessionId: '',
  updatedAt: 0,
}

const now = 1000 * hourMs

test('lists earlier chats and saved sessions newest first with relative times', () => {
  const history = [chat('Older chat', now - 2 * hourMs), chat('Newer chat', now - 5 * minuteMs, true)]
  const saved = [savedSession('saved-1', 'Saved session', now - hourMs)]

  expect(getRecentSessions(history, emptyChat, now, saved)).toStrictEqual([
    { bookmarked: true, current: false, id: 'Newer chat', running: false, time: '5m', title: 'Newer chat' },
    { bookmarked: false, current: false, id: 'session:saved-1', running: false, time: '1h', title: 'Saved session' },
    { bookmarked: false, current: false, id: 'Older chat', running: false, time: '2h', title: 'Older chat' },
  ])
})

test('lists at most the newest three sessions', () => {
  const saved = Array.from({ length: 6 }, (_, index) => savedSession(`saved-${index}`, `Session ${index}`, now - index * minuteMs))

  const items = getRecentSessions([], emptyChat, now, saved)

  expect(maximumRecentSessions).toBe(3)
  expect(items.map((item) => item.title)).toStrictEqual(['Session 0', 'Session 1', 'Session 2'])
  expect(getRecentSessions([], emptyChat, now, saved, 5)).toHaveLength(5)
})

test('lists a saved session once when a chat of the view continues it', () => {
  const history = [chat('a', now - minuteMs)]
  const saved = [savedSession('session-a', 'Saved a', now), savedSession('other', 'Other', now - hourMs)]

  expect(getRecentSessions(history, emptyChat, now, saved).map((item) => item.id)).toStrictEqual(['a', 'session:other'])
})

test('leaves out the saved session of the open chat', () => {
  const current: ClaudeChat = { ...emptyChat, sessionId: 'open-session' }
  const saved = [savedSession('open-session', 'Open', now), savedSession('other', 'Other', now - hourMs)]

  expect(getRecentSessions([], current, now, saved).map((item) => item.id)).toStrictEqual(['session:other'])
})

test('lists nothing without earlier chats or saved sessions', () => {
  expect(getRecentSessions([], emptyChat, now)).toStrictEqual([])
})
