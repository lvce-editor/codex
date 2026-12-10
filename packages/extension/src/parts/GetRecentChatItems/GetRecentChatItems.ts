import type { RecentChatItem } from '../RecentChats/RecentChats.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import { formatRelativeTime } from '../FormatRelativeTime/FormatRelativeTime.ts'
import { getMatchingSessions } from '../GetMatchingSessions/GetMatchingSessions.ts'
import { getRecentChatTitle } from '../GetRecentChatTitle/GetRecentChatTitle.ts'
import { isActive } from '../IsActive/IsActive.ts'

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
