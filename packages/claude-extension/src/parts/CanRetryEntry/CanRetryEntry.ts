import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

/**
Whether a turn can be sent again with Try again. Only a failed turn can, so
stopped and successful turns do not offer it.
*/
export const canRetryEntry = (entry: Readonly<ClaudeEntry>): boolean => entry.status === 'failed'
