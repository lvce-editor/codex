import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

/**
Whether a turn shows its error as an error row. A CLI process that exited with
an error shows a banner instead, see renderEntryError.
*/
export const hasEntryErrorRow = (entry: Readonly<ClaudeEntry>): boolean => Boolean(entry.error) && entry.errorKind !== 'exitCode'
