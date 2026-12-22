import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import { addChat } from '../src/parts/AddChat/AddChat.ts'
import { archiveAfterMs, dayMs, maximumChats, type ChatHistorySection, type ClaudeChat } from '../src/parts/ChatHistory/ChatHistory.ts'
import { createChatId } from '../src/parts/CreateChatId/CreateChatId.ts'
import { formatRelativeTime } from '../src/parts/FormatRelativeTime/FormatRelativeTime.ts'
import { getChatHistorySections } from '../src/parts/GetChatHistorySections/GetChatHistorySections.ts'
import { getChatTitle, getFullChatTitle } from '../src/parts/GetChatTitle/GetChatTitle.ts'
import { defaultHeaderTitle, getHeaderTitle } from '../src/parts/GetHeaderTitle/GetHeaderTitle.ts'
import { getHistoryItemIds } from '../src/parts/GetHistoryItemIds/GetHistoryItemIds.ts'
import { getVisibleHistorySections } from '../src/parts/GetVisibleHistorySections/GetVisibleHistorySections.ts'
import { removeChat } from '../src/parts/RemoveChat/RemoveChat.ts'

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

const chat = (id: string, updatedAt: number, bookmarked = false, prompt = id): ClaudeChat => ({
  bookmarked,
  entries: [entry(prompt)],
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

// The open chat before its first prompt, listed first in Recent.
const untitledCurrentItem = {
  bookmarked: false,
  current: true,
  id: 'current',
  running: false,
  time: 'now',
  title: 'Untitled',
}

test('uses the first line of the first prompt as the title', () => {
  expect(getChatTitle([entry('  Fix the build\nand run tests'), entry('x')])).toBe('Fix the build')
  expect(getChatTitle([])).toBe('Untitled')
  const blankPrompt = ' '.repeat(3)
  expect(getChatTitle([entry(blankPrompt)])).toBe('Untitled')
  const longPrompt = 'a'.repeat(100)
  const longTitle = `${longPrompt.slice(0, 79)}…`
  expect(getChatTitle([entry(longPrompt)])).toBe(longTitle)
})

test('creates the next free chat id', () => {
  expect(createChatId([])).toBe('chat-1')
  expect(createChatId(['chat-1', 'chat-7', 'other', 'chat-x'])).toBe('chat-8')
})

test('adds a chat to the front and replaces an older copy', () => {
  const history = [chat('a', 1), chat('b', 2)]
  const updated = { ...chat('b', 3), bookmarked: true }

  expect(addChat(history, updated).map((item) => item.id)).toStrictEqual(['b', 'a'])
  expect(addChat(history, updated)[0]).toBe(updated)
})

test('does not keep empty chats', () => {
  const history = [chat('a', 1)]

  expect(addChat(history, emptyChat)).toStrictEqual(history)
  expect(addChat(history, { ...emptyChat, id: 'a' })).toStrictEqual([])
})

test('forgets the oldest chats without a bookmark', () => {
  const bookmarked = chat('bookmarked', 0, true)
  let history: readonly ClaudeChat[] = [bookmarked]
  for (let index = 0; index < maximumChats + 2; index++) {
    history = addChat(history, chat(`chat-${index}`, index + 1))
  }

  expect(history).toHaveLength(maximumChats + 1)
  expect(history).toContain(bookmarked)
  expect(history.map((item) => item.id)).not.toContain('chat-0')
  expect(history.map((item) => item.id)).not.toContain('chat-1')
  expect(history[0]?.id).toBe(`chat-${maximumChats + 1}`)
})

test('removes a chat', () => {
  expect(removeChat([chat('a', 1), chat('b', 2)], 'a')).toStrictEqual([chat('b', 2)])
})

test('formats relative times', () => {
  const now = Date.UTC(2026, 11, 10, 12)

  expect(formatRelativeTime(0, now)).toBe('')
  expect(formatRelativeTime(now - 10_000, now)).toBe('just now')
  expect(formatRelativeTime(now + 10_000, now)).toBe('just now')
  expect(formatRelativeTime(now - 5 * 60_000, now)).toBe('5m')
  expect(formatRelativeTime(now - 3 * 3_600_000, now)).toBe('3h')
  expect(formatRelativeTime(now - 2 * 86_400_000, now)).toBe('2d')
  expect(formatRelativeTime(now - 14 * 86_400_000, now)).toBe('2w')
  expect(formatRelativeTime(now - 120 * 86_400_000, now)).toBe('4mo')
  expect(formatRelativeTime(now - 400 * 86_400_000, now)).toBe('1y')
})

test('lists bookmarks first, then recent chats, each newest first', () => {
  const now = 10 * 60_000
  const current = { ...chat('', now, false, 'Current'), id: '' }
  const sections = getChatHistorySections([chat('old', 60_000), chat('new', 5 * 60_000), chat('saved', 0, true)], current, now)

  expect(sections).toStrictEqual([
    {
      items: [
        {
          bookmarked: true,
          current: false,
          id: 'saved',
          running: false,
          time: '',
          title: 'saved',
        },
      ],
      title: 'Bookmarks',
    },
    {
      items: [
        {
          bookmarked: false,
          current: true,
          id: 'current',
          running: false,
          time: 'just now',
          title: 'Current',
        },
        {
          bookmarked: false,
          current: false,
          id: 'new',
          running: false,
          time: '5m',
          title: 'new',
        },
        {
          bookmarked: false,
          current: false,
          id: 'old',
          running: false,
          time: '9m',
          title: 'old',
        },
      ],
      title: 'Recent',
    },
  ])
})

test('lists an empty open chat as Untitled, before its first prompt', () => {
  expect(getChatHistorySections([], emptyChat, 0)).toStrictEqual([{ items: [untitledCurrentItem], title: 'Recent' }])
  expect(getChatHistorySections([], { ...emptyChat, bookmarked: true }, 0)).toStrictEqual([
    { items: [{ ...untitledCurrentItem, bookmarked: true }], title: 'Bookmarks' },
  ])
})

const saved = (sessionId: string, updatedAt: number): ClaudeChat => ({
  bookmarked: false,
  entries: [],
  id: `session:${sessionId}`,
  sessionId,
  title: `Title of ${sessionId}\nsecond line`,
  updatedAt,
})

test('lists saved sessions of the Claude CLI with the chats of the view', () => {
  const now = 10 * 60_000
  const sections = getChatHistorySections([chat('a', 2 * 60_000)], emptyChat, now, [
    saved('cli-new', 8 * 60_000),
    saved('session-a', 9 * 60_000),
    saved('cli-old', 0),
  ])

  // session-a is continued by chat a already.
  expect(sections).toStrictEqual([
    {
      items: [
        untitledCurrentItem,
        {
          bookmarked: false,
          current: false,
          id: 'session:cli-new',
          running: false,
          time: '2m',
          title: 'Title of cli-new',
        },
        {
          bookmarked: false,
          current: false,
          id: 'a',
          running: false,
          time: '8m',
          title: 'a',
        },
        {
          bookmarked: false,
          current: false,
          id: 'session:cli-old',
          running: false,
          time: '',
          title: 'Title of cli-old',
        },
      ],
      title: 'Recent',
    },
  ])
  // The open chat continues a saved session.
  expect(
    getChatHistorySections([], { ...chat('', now), sessionId: 'cli-new' }, now, [saved('cli-new', 0)])[0]?.items.map((item) => item.id),
  ).toStrictEqual(['current'])
})

test('prefers the title that the Claude CLI gave the session over the first prompt', () => {
  expect(getChatTitle([entry('Prompt')], 'Saved title')).toBe('Saved title')
  expect(getChatTitle([], 'Saved title')).toBe('Saved title')
  expect(getChatTitle([entry('Prompt')], '  ')).toBe('Prompt')
  expect(getChatTitle([entry('Prompt')], 'First line\nsecond line')).toBe('First line')
})

test('uses the chat title in the header, or Claude Code for a new chat', () => {
  expect(getHeaderTitle([], '')).toBe(defaultHeaderTitle)
  const blank = ' '.repeat(3)
  const blankEntry = entry(blank)
  expect(getHeaderTitle([], blank)).toBe(defaultHeaderTitle)
  expect(getHeaderTitle([blankEntry], '')).toBe(defaultHeaderTitle)
  expect(getHeaderTitle([entry('Add a multiply function\nto math.js')], '')).toBe('Add a multiply function')
  expect(getHeaderTitle([entry('Add a multiply function')], 'Add multiply')).toBe('Add multiply')
  expect(getHeaderTitle([], 'Fix flaky login')).toBe('Fix flaky login')
  const longTitle = 'b'.repeat(200)
  expect(getHeaderTitle([], longTitle)).toBe(`${longTitle.slice(0, 79)}…`)
  expect(getFullChatTitle([], longTitle)).toBe(longTitle)
})

const fortyDaysAgo = (now: number): number => now - 40 * dayMs

test('archives chats without a bookmark last used more than 14 days ago, after Recent', () => {
  const now = 100 * dayMs
  const sections = getChatHistorySections(
    [chat('recent', now - 13 * dayMs), chat('boundary', now - archiveAfterMs), chat('old', fortyDaysAgo(now))],
    emptyChat,
    now,
  )

  expect(sections.map((section) => section.title)).toStrictEqual(['Recent', 'Archived sessions'])
  expect(sections[0]?.items.map((item) => item.id)).toStrictEqual(['current', 'recent', 'boundary'])
  expect(sections[1]).toStrictEqual({
    collapsed: true,
    collapsible: true,
    items: [expect.objectContaining({ id: 'old' })],
    title: 'Archived sessions',
  })
})

test('archives the chat that is just past the 14 day limit', () => {
  const now = 100 * dayMs
  const sections = getChatHistorySections([chat('just-past', now - archiveAfterMs - 1)], emptyChat, now)

  expect(sections.map((section) => section.title)).toStrictEqual(['Recent', 'Archived sessions'])
  expect(sections[0]?.items.map((item) => item.id)).toStrictEqual(['current'])
  expect(sections[1]?.items.map((item) => item.id)).toStrictEqual(['just-past'])
})

test('keeps every session in Recent when archiving is off', () => {
  const now = 100 * dayMs
  const sections = getChatHistorySections([chat('old', fortyDaysAgo(now))], emptyChat, now, [], false)

  expect(sections).toStrictEqual([{ items: [untitledCurrentItem, expect.objectContaining({ id: 'old' })], title: 'Recent' }])
})

test('never archives bookmarked chats or the open chat', () => {
  const now = 100 * dayMs
  const current = { ...chat('', fortyDaysAgo(now), false, 'Open chat'), id: '' }
  const sections = getChatHistorySections([chat('saved', fortyDaysAgo(now), true), chat('old', fortyDaysAgo(now))], current, now)

  expect(sections.map((section) => section.title)).toStrictEqual(['Bookmarks', 'Recent', 'Archived sessions'])
  expect(sections[0]?.items.map((item) => item.id)).toStrictEqual(['saved'])
  expect(sections[0]?.items[0]?.bookmarked).toBe(true)
  expect(sections[1]?.items.map((item) => item.id)).toStrictEqual(['current'])
  expect(sections[1]?.items[0]?.current).toBe(true)
  expect(sections[2]?.items.map((item) => item.id)).toStrictEqual(['old'])
})

test('archives saved sessions of the Claude CLI that are old', () => {
  const now = 100 * dayMs
  const sections = getChatHistorySections([], emptyChat, now, [saved('cli-old', fortyDaysAgo(now)), saved('cli-new', now - 60_000)])

  expect(sections.map((section) => section.title)).toStrictEqual(['Recent', 'Archived sessions'])
  expect(sections[1]?.items.map((item) => item.id)).toStrictEqual(['session:cli-old'])
})

const getTitles = (sections: readonly ChatHistorySection[]): readonly (readonly [string, boolean, number])[] =>
  sections.map((section): readonly [string, boolean, number] => [section.title, section.collapsed ?? false, section.items.length])

test('shows archived sessions folded unless expanded or searched', () => {
  const now = 100 * dayMs
  const history = [chat('recent', now - 60_000, false, 'Fix flaky login'), chat('old', fortyDaysAgo(now), false, 'Old flaky test')]
  expect(getTitles(getVisibleHistorySections(history, emptyChat, now, [], '', true, false))).toStrictEqual([
    ['Recent', false, 2],
    ['Archived sessions', true, 1],
  ])
  expect(getTitles(getVisibleHistorySections(history, emptyChat, now, [], '', true, true))).toStrictEqual([
    ['Recent', false, 2],
    ['Archived sessions', false, 1],
  ])
  // A search finds the archived session even while the group is folded.
  // The open chat does not match the search, so it is not shown.
  expect(getTitles(getVisibleHistorySections(history, emptyChat, now, [], 'flaky', true, false))).toStrictEqual([
    ['Recent', false, 1],
    ['Archived sessions', false, 1],
  ])
  expect(getHistoryItemIds(getVisibleHistorySections(history, emptyChat, now, [], '', true, false))).toStrictEqual(['current', 'recent'])
  expect(getHistoryItemIds(getVisibleHistorySections(history, emptyChat, now, [], '', true, true))).toStrictEqual(['current', 'recent', 'old'])
})
