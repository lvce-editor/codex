import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { ForkSource } from '../MessageActions/MessageActions.ts'

/**
Where a side question continues the conversation of the chat: after the latest
answer that has the ids for a fork, so Claude knows the conversation without
adding to it. Returns null for a chat without such an answer, whose side
question starts a new session.
*/
export const getSideQuestionSource = (entries: readonly ClaudeEntry[]): ForkSource | null => {
  for (let index = entries.length - 1; index >= 0; index--) {
    const { messageId, sessionId } = entries[index]
    if (messageId && sessionId) {
      return { messageId, sessionId }
    }
  }
  return null
}
