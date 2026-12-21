import type { ClaudeChat } from '../ChatHistory/ChatHistory.ts'

/**
The id of the chat that Reopen Closed Session opens: the chat closed last that
is still in the session history and is not the open chat, or an empty string
when there is none.
*/
export const getClosedChatToReopen = (closedChatIds: readonly string[], history: readonly ClaudeChat[], currentId: string): string => {
  const ids = new Set(history.map((chat) => chat.id))
  return closedChatIds.findLast((id) => id !== currentId && ids.has(id)) || ''
}
