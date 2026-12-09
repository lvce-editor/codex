import type { CodexThread } from '../CodexTypes/CodexTypes.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import { isActive } from '../Status/Status.ts'

export interface RecentChatItem {
  readonly current: boolean
  readonly cwd: string
  readonly id: string
  readonly inProgress: boolean
  readonly time: string
  readonly title: string
}

const minuteMs = 60_000
const dayMs = 86_400_000

const startOfDay = (timeMs: number): number => {
  const date = new Date(timeMs)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

const getCalendarDays = (timeMs: number, nowMs: number): number => {
  const difference = startOfDay(nowMs) - startOfDay(timeMs)
  return Math.max(1, Math.round(difference / dayMs))
}

/**
Formats the time of a chat like the recent chats menu of the Codex VS Code
extension: "just now", "5m", "3h", "2d", "1w", "4mo", "1y". Days are counted
in calendar days, like there.
*/
export const formatRelativeTime = (
  timestampSeconds: number,
  nowMs: number,
): string => {
  if (!timestampSeconds) {
    return ''
  }
  const timeMs = timestampSeconds * 1000
  if (nowMs - timeMs < minuteMs) {
    return 'just now'
  }
  const minutes = Math.max(1, Math.floor((nowMs - timeMs) / minuteMs))
  if (minutes < 60) {
    return `${minutes}m`
  }
  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `${hours}h`
  }
  const days = getCalendarDays(timeMs, nowMs)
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

export const getRecentChatTitle = (thread: Readonly<CodexThread>): string =>
  thread.name || thread.preview || 'Untitled session'

const getQuery = (state: Readonly<CodexViewState>): string =>
  state.recentChats.filter.trim().toLowerCase()

const getMatchingSessions = (
  state: Readonly<CodexViewState>,
): readonly CodexThread[] => {
  const query = getQuery(state)
  if (!query) {
    return state.sessions
  }
  return state.sessions.filter((thread) =>
    getRecentChatTitle(thread).toLowerCase().includes(query),
  )
}

export const getRecentChatItems = (
  state: Readonly<CodexViewState>,
  nowMs: number,
): readonly RecentChatItem[] => {
  const currentId =
    state.mode === 'detail' ? state.selectedSession?.id || '' : ''
  return getMatchingSessions(state).map((thread) => ({
    current: thread.id === currentId,
    cwd: thread.cwd,
    id: thread.id,
    inProgress: isActive(thread.status),
    time: formatRelativeTime(thread.updatedAt, nowMs),
    title: getRecentChatTitle(thread),
  }))
}

export const getInProgressCount = (state: Readonly<CodexViewState>): number =>
  state.sessions.filter((thread) => isActive(thread.status)).length

export const getRecentChatsTriggerLabel = (count: number): string =>
  `Recent chats. ${count} in progress`

export const getInProgressAnnouncement = (count: number): string => {
  if (count === 0) {
    return 'No chats in progress'
  }
  return count === 1 ? '1 chat in progress' : `${count} chats in progress`
}

export const getEmptyMessage = (state: Readonly<CodexViewState>): string =>
  getQuery(state) ? 'No chats found' : 'No chats yet'

export const canShowRecentChats = (state: Readonly<CodexViewState>): boolean =>
  state.mode === 'list' || state.mode === 'detail'

export const isRecentChatsOpen = (state: Readonly<CodexViewState>): boolean =>
  state.recentChats.visible && canShowRecentChats(state)

const getCount = (state: Readonly<CodexViewState>): number =>
  getMatchingSessions(state).length

/**
The index of the highlighted chat, or -1 when no chat is highlighted. Like in
VS Code, no chat is highlighted until the arrow keys are used.
*/
export const getRecentChatsSelectedIndex = (
  state: Readonly<CodexViewState>,
): number => {
  const count = getCount(state)
  const { selectedIndex } = state.recentChats
  if (count === 0 || selectedIndex < 0) {
    return -1
  }
  return Math.min(selectedIndex, count - 1)
}

export const moveRecentChatsSelection = (
  state: Readonly<CodexViewState>,
  delta: number,
): number => {
  const count = getCount(state)
  if (count === 0) {
    return -1
  }
  const current = getRecentChatsSelectedIndex(state)
  if (current === -1) {
    return delta > 0 ? 0 : count - 1
  }
  return (current + delta + count) % count
}

/**
The chat that Enter opens: the highlighted chat, otherwise the first match.
*/
export const getRecentChatToOpen = (
  state: Readonly<CodexViewState>,
): string => {
  const sessions = getMatchingSessions(state)
  const index = Math.max(0, getRecentChatsSelectedIndex(state))
  return sessions[index]?.id || ''
}
