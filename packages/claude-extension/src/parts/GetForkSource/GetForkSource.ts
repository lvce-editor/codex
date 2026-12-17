import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { ForkSource } from '../MessageActions/MessageActions.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'

/**
Where a fork before the prompt at the index continues. Returns null to fork
before the first prompt, which starts a new session, and undefined when the
turn before is missing the ids for a fork, for example in saved state from
before the message actions.
*/
export const getForkSource = (entries: readonly ClaudeEntry[], index: number): ForkSource | null | undefined => {
  if (index === 0) {
    return null
  }
  const previous = getItemAt(entries, index - 1)
  if (!previous?.messageId || !previous.sessionId) {
    return undefined
  }
  return { messageId: previous.messageId, sessionId: previous.sessionId }
}
