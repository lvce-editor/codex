import type { CodexThread } from '../CodexTypes/CodexTypes.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getQuery } from '../GetQuery/GetQuery.ts'
import { getRecentChatTitle } from '../GetRecentChatTitle/GetRecentChatTitle.ts'

export const getMatchingSessions = (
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
