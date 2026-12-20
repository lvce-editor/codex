import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

// The run of the turn that is still running in a chat, or an empty string.
export const getRunningEntryId = (entries: readonly ClaudeEntry[]): string => entries.findLast((entry) => entry.status === 'running')?.id || ''
