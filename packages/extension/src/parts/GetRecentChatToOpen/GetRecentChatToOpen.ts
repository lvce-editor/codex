import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getMatchingSessions } from '../GetMatchingSessions/GetMatchingSessions.ts'
import { getRecentChatsSelectedIndex } from '../GetRecentChatsSelectedIndex/GetRecentChatsSelectedIndex.ts'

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
