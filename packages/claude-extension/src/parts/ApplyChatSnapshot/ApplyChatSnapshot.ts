import type { ClaudeChat } from '../ChatHistory/ChatHistory.ts'
import type { RunSnapshot } from '../ClaudeTypes/ClaudeTypes.ts'
import { applyRunSnapshot } from '../ApplyRunSnapshot/ApplyRunSnapshot.ts'

/**
A chat of the session history with the latest output of a run that continues
while another chat is shown.
*/
export const applyChatSnapshot = (chat: Readonly<ClaudeChat>, snapshot: Readonly<RunSnapshot>): ClaudeChat => {
  const entries = chat.entries.map((entry) => (entry.id === snapshot.id ? applyRunSnapshot(entry, snapshot) : entry))
  if (!snapshot.sessionId) {
    return { ...chat, entries }
  }
  // A forked chat continues in its own session from now on.
  const { forkSource: _forkSource, ...rest } = chat
  return { ...rest, entries, sessionId: snapshot.sessionId }
}
