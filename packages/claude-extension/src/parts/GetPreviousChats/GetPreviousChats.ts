import type { ClaudeChat } from '../ChatHistory/ChatHistory.ts'
import { byUpdatedAtDescending } from '../ByUpdatedAtDescending/ByUpdatedAtDescending.ts'

/**
The chats other than the open one, newest first: the earlier chats of the view
and the saved sessions of the Claude CLI that no chat of the view continues
already.
*/
export const getPreviousChats = (
  history: readonly ClaudeChat[],
  current: Readonly<ClaudeChat>,
  savedSessions: readonly ClaudeChat[] = [],
): readonly ClaudeChat[] => {
  const knownSessionIds = new Set([current, ...history].map((chat) => chat.sessionId).filter(Boolean))
  return [...history, ...savedSessions.filter((session) => !knownSessionIds.has(session.sessionId))].toSorted(byUpdatedAtDescending)
}
