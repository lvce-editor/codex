import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

/**
Whether the files can be restored to their state before the prompt. That
needs the prompt uuid in its session.
*/
export const canRewindEntry = (entry: Readonly<ClaudeEntry>): boolean =>
  Boolean(entry.promptId && entry.sessionId)
