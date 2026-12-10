import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

/**
A previous chat of the view, kept so it can be opened again from the session
history, like the past conversations of the Claude Code VS Code extension.
*/
export interface ClaudeChat {
  readonly bookmarked: boolean
  readonly entries: readonly ClaudeEntry[]
  readonly id: string
  // The Claude CLI session, so a follow-up prompt resumes the conversation.
  readonly sessionId: string
  // When the latest prompt was sent, in milliseconds.
  readonly updatedAt: number
}

export interface ChatHistoryItem {
  readonly bookmarked: boolean
  readonly current: boolean
  readonly id: string
  readonly time: string
  readonly title: string
}

export interface ChatHistorySection {
  readonly items: readonly ChatHistoryItem[]
  readonly title: string
}

/**
Chats without a bookmark beyond this count are forgotten, oldest first.
Bookmarked chats are always kept.
*/
export const maximumChats = 50

export const currentChatId = 'current'

const maximumTitleLength = 80

export const untitledChatTitle = 'Untitled'

export const getChatTitle = (entries: readonly ClaudeEntry[]): string => {
  const firstLine = (entries[0]?.prompt || '').trim().split('\n', 1)[0] || ''
  const title = firstLine.trim()
  if (!title) {
    return untitledChatTitle
  }
  return title.length > maximumTitleLength
    ? `${title.slice(0, maximumTitleLength - 1)}…`
    : title
}

const chatIdPrefix = 'chat-'

const getChatNumber = (id: string): number => {
  if (!id.startsWith(chatIdPrefix)) {
    return 0
  }
  const value = Number(id.slice(chatIdPrefix.length))
  return Number.isSafeInteger(value) && value > 0 ? value : 0
}

/**
The next free id: `chat-1`, `chat-2` and so on.
*/
export const createChatId = (usedIds: readonly string[]): string =>
  `${chatIdPrefix}${Math.max(0, ...usedIds.map(getChatNumber)) + 1}`

const byUpdatedAtDescending = (
  a: Readonly<ClaudeChat>,
  b: Readonly<ClaudeChat>,
): number => b.updatedAt - a.updatedAt

/**
Adds a chat to the front of the history, replacing an older copy of it. Empty
chats are not kept.
*/
export const addChat = (
  history: readonly ClaudeChat[],
  chat: Readonly<ClaudeChat>,
): readonly ClaudeChat[] => {
  const others = history.filter((item) => item.id !== chat.id)
  if (chat.entries.length === 0) {
    return others
  }
  let withoutBookmark = 0
  return [chat, ...others].filter((item) => {
    if (item.bookmarked) {
      return true
    }
    withoutBookmark++
    return withoutBookmark <= maximumChats
  })
}

export const removeChat = (
  history: readonly ClaudeChat[],
  id: string,
): readonly ClaudeChat[] => history.filter((item) => item.id !== id)

const minuteMs = 60_000
const hourMs = 60 * minuteMs
const dayMs = 24 * hourMs

/**
Formats when a chat was last used: "just now", "5m", "3h", "2d", "1w",
"4mo", "1y".
*/
export const formatRelativeTime = (timeMs: number, nowMs: number): string => {
  if (!timeMs) {
    return ''
  }
  const elapsed = Math.max(0, nowMs - timeMs)
  if (elapsed < minuteMs) {
    return 'just now'
  }
  if (elapsed < hourMs) {
    return `${Math.floor(elapsed / minuteMs)}m`
  }
  if (elapsed < dayMs) {
    return `${Math.floor(elapsed / hourMs)}h`
  }
  const days = Math.floor(elapsed / dayMs)
  if (days < 7) {
    return `${days}d`
  }
  if (days < 30) {
    return `${Math.floor(days / 7)}w`
  }
  if (days < 365) {
    return `${Math.floor(days / 30)}mo`
  }
  return `${Math.floor(days / 365)}y`
}

interface ListedChat {
  readonly chat: ClaudeChat
  readonly current: boolean
}

const toItem = (
  { chat, current }: Readonly<ListedChat>,
  nowMs: number,
): ChatHistoryItem => ({
  bookmarked: chat.bookmarked,
  current,
  id: current ? currentChatId : chat.id,
  time: formatRelativeTime(chat.updatedAt, nowMs),
  title: getChatTitle(chat.entries),
})

/**
The sessions shown in the session history: bookmarked chats first, then the
other chats, each newest first. The open chat is included when it has
messages.
*/
export const getChatHistorySections = (
  history: readonly ClaudeChat[],
  current: Readonly<ClaudeChat>,
  nowMs: number,
): readonly ChatHistorySection[] => {
  const listed: readonly ListedChat[] = [
    ...(current.entries.length > 0 ? [{ chat: current, current: true }] : []),
    ...history
      .toSorted(byUpdatedAtDescending)
      .map((chat) => ({ chat, current: false })),
  ]
  const toItems = (bookmarked: boolean): readonly ChatHistoryItem[] =>
    listed
      .filter((item) => item.chat.bookmarked === bookmarked)
      .map((item) => toItem(item, nowMs))
  const sections: readonly ChatHistorySection[] = [
    { items: toItems(true), title: 'Bookmarks' },
    { items: toItems(false), title: 'Recent' },
  ]
  return sections.filter(({ items }) => items.length > 0)
}
