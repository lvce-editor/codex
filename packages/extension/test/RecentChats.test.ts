import { expect, test } from '@jest/globals'
import type { CodexThread } from '../src/parts/CodexTypes/CodexTypes.ts'
import { formatRelativeTime } from '../src/parts/FormatRelativeTime/FormatRelativeTime.ts'
import { getEmptyMessage } from '../src/parts/GetEmptyMessage/GetEmptyMessage.ts'
import { getInProgressAnnouncement } from '../src/parts/GetInProgressAnnouncement/GetInProgressAnnouncement.ts'
import { getRecentChatItems } from '../src/parts/GetRecentChatItems/GetRecentChatItems.ts'
import { getRecentChatsSelectedIndex } from '../src/parts/GetRecentChatsSelectedIndex/GetRecentChatsSelectedIndex.ts'
import { getRecentChatToOpen } from '../src/parts/GetRecentChatToOpen/GetRecentChatToOpen.ts'
import { isRecentChatsOpen } from '../src/parts/IsRecentChatsOpen/IsRecentChatsOpen.ts'
import { moveRecentChatsSelection } from '../src/parts/MoveRecentChatsSelection/MoveRecentChatsSelection.ts'
import { render } from '../src/parts/Render/Render.ts'
import {
  createInitialState,
  type CodexViewState,
  type RecentChatsState,
} from '../src/parts/ViewState/ViewState.ts'

const now = new Date(2026, 11, 8, 22, 59, 0).getTime()

const secondsAgo = (seconds: number): number => Math.floor(now / 1000) - seconds

const minute = 60
const hour = 60 * minute
const day = 24 * hour

const createThread = (
  id: string,
  name: string,
  overrides: Readonly<Partial<CodexThread>> = {},
): CodexThread => ({
  cliVersion: '0.1.0',
  createdAt: 1_700_000_000,
  cwd: `/workspace/${id}`,
  id,
  name,
  preview: name,
  status: { type: 'idle' },
  turns: [],
  updatedAt: secondsAgo(7 * day),
  ...overrides,
})

const sessions: readonly CodexThread[] = [
  createThread('thread-1', 'New chat'),
  createThread('thread-2', 'Troubleshoot USB mouse', {
    status: { activeFlags: [], type: 'active' },
  }),
  createThread('thread-3', 'Mark AI apps apt-hold', {
    updatedAt: secondsAgo(40 * day),
  }),
]

const createState = (
  recentChats: Readonly<Partial<RecentChatsState>>,
  overrides: Readonly<Partial<CodexViewState>> = {},
): CodexViewState => ({
  ...createInitialState(),
  loading: false,
  recentChats: {
    filter: '',
    selectedIndex: -1,
    visible: true,
    ...recentChats,
  },
  sessions,
  ...overrides,
})

test('formats times like the Codex VS Code extension', () => {
  expect(formatRelativeTime(secondsAgo(10), now)).toBe('just now')
  expect(formatRelativeTime(secondsAgo(5 * minute), now)).toBe('5m')
  expect(formatRelativeTime(secondsAgo(3 * hour), now)).toBe('3h')
  expect(formatRelativeTime(secondsAgo(2 * day), now)).toBe('2d')
  expect(formatRelativeTime(secondsAgo(7 * day), now)).toBe('1w')
  expect(formatRelativeTime(secondsAgo(20 * day), now)).toBe('2w')
  expect(formatRelativeTime(secondsAgo(40 * day), now)).toBe('1mo')
  expect(formatRelativeTime(secondsAgo(400 * day), now)).toBe('1y')
  expect(formatRelativeTime(0, now)).toBe('')
})

test('counts days in calendar days', () => {
  const lateYesterday = new Date(2026, 11, 7, 23, 0, 0).getTime() / 1000
  const earlyToday = new Date(2026, 11, 8, 0, 30, 0).getTime()
  const muchLater = new Date(2026, 11, 9, 0, 30, 0).getTime()
  expect(formatRelativeTime(lateYesterday, earlyToday)).toBe('1h')
  expect(formatRelativeTime(lateYesterday, muchLater)).toBe('2d')
})

test('lists recent chats with their relative time and progress', () => {
  expect(getRecentChatItems(createState({}), now)).toEqual([
    {
      current: false,
      cwd: '/workspace/thread-1',
      id: 'thread-1',
      inProgress: false,
      time: '1w',
      title: 'New chat',
    },
    {
      current: false,
      cwd: '/workspace/thread-2',
      id: 'thread-2',
      inProgress: true,
      time: '1w',
      title: 'Troubleshoot USB mouse',
    },
    {
      current: false,
      cwd: '/workspace/thread-3',
      id: 'thread-3',
      inProgress: false,
      time: '1mo',
      title: 'Mark AI apps apt-hold',
    },
  ])
})

test('marks the open chat as current', () => {
  const state = createState(
    {},
    { mode: 'detail', selectedSession: sessions[1] },
  )
  const items = getRecentChatItems(state, now)
  expect(items.map((item) => item.current)).toEqual([false, true, false])
})

test('filters case-insensitively by title and ignores surrounding spaces', () => {
  const state = createState({ filter: '  USB ' })
  expect(getRecentChatItems(state, now).map((item) => item.id)).toEqual([
    'thread-2',
  ])
})

test('shows the empty message for no chats and for no matches', () => {
  expect(getEmptyMessage(createState({}))).toBe('No chats yet')
  expect(getEmptyMessage(createState({ filter: 'zzz' }))).toBe('No chats found')
})

test('moves the highlighted chat with wrap-around', () => {
  const state = createState({})
  expect(getRecentChatsSelectedIndex(state)).toBe(-1)
  expect(moveRecentChatsSelection(state, 1)).toBe(0)
  expect(moveRecentChatsSelection(state, -1)).toBe(2)
  expect(moveRecentChatsSelection(createState({ selectedIndex: 2 }), 1)).toBe(0)
  expect(moveRecentChatsSelection(createState({ filter: 'zzz' }), 1)).toBe(-1)
})

test('opens the highlighted chat or else the first match', () => {
  expect(getRecentChatToOpen(createState({}))).toBe('thread-1')
  expect(getRecentChatToOpen(createState({ selectedIndex: 2 }))).toBe(
    'thread-3',
  )
  expect(getRecentChatToOpen(createState({ filter: 'apt' }))).toBe('thread-3')
  expect(getRecentChatToOpen(createState({ filter: 'zzz' }))).toBe('')
})

test('is only shown in the chats list and chat detail', () => {
  expect(isRecentChatsOpen(createState({}))).toBe(true)
  expect(isRecentChatsOpen(createState({ visible: false }))).toBe(false)
  expect(isRecentChatsOpen(createState({}, { mode: 'new' }))).toBe(false)
})

test('announces the number of chats in progress', () => {
  expect(getInProgressAnnouncement(0)).toBe('No chats in progress')
  expect(getInProgressAnnouncement(1)).toBe('1 chat in progress')
  expect(getInProgressAnnouncement(2)).toBe('2 chats in progress')
})

test('renders the history button in the chats header', () => {
  const dom = render(createState({ visible: false }))
  expect(dom).toContainEqual(
    expect.objectContaining({
      ariaExpanded: false,
      ariaLabel: 'Recent chats. 1 in progress',
      className:
        'CodexIconButton CodexRecentChatsButton CodexRecentChatsButtonBusy',
      name: 'toggleRecentChats',
      title: 'Chat history',
    }),
  )
  expect(dom).not.toContainEqual(
    expect.objectContaining({ className: 'CodexRecentChats' }),
  )
})

test('renders the search field and chats of the open picker', () => {
  const dom = render(createState({ filter: 'u', selectedIndex: 0 }))
  expect(dom).toContainEqual(
    expect.objectContaining({
      className: 'CodexRecentChatsInput',
      name: 'recentChatsFilter',
      placeholder: 'Search recent chats',
      value: 'u',
    }),
  )
  expect(dom).toContainEqual(
    expect.objectContaining({ name: 'clearRecentChatsFilter' }),
  )
  expect(dom).toContainEqual(
    expect.objectContaining({
      ariaSelected: true,
      className: 'CodexRecentChatsItem CodexRecentChatsItemSelected',
      name: 'recentChat:thread-2',
      role: 'option',
    }),
  )
  expect(dom).toContainEqual(
    expect.objectContaining({ className: 'CodexRecentChatsProgress' }),
  )
})

test('renders the history button in the chat detail header', () => {
  const dom = render(
    createState({}, { mode: 'detail', selectedSession: sessions[0] }),
  )
  expect(dom).toContainEqual(
    expect.objectContaining({ name: 'toggleRecentChats' }),
  )
  expect(dom).toContainEqual(
    expect.objectContaining({
      ariaCurrent: 'page',
      name: 'recentChat:thread-1',
    }),
  )
})
