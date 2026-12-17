import type { ClaudeChat } from '../ChatHistory/ChatHistory.ts'
import type { SessionSummary } from '../ClaudeTypes/ClaudeTypes.ts'
import { savedSessionIdPrefix } from '../ChatHistory/ChatHistory.ts'

/**
A saved session of the Claude CLI as a chat of the session history. Its
messages are read when it is opened.
*/
export const toSavedSession = (
  session: Readonly<SessionSummary>,
  nowMs: number,
): ClaudeChat => ({
  bookmarked: false,
  entries: [],
  id: `${savedSessionIdPrefix}${session.sessionId}`,
  sessionId: session.sessionId,
  title: session.title,
  updatedAt: nowMs - session.ageMs,
})
