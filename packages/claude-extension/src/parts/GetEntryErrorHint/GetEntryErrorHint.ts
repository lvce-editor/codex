import type { ClaudeEntry, ErrorKind } from '../ClaudeTypes/ClaudeTypes.ts'

// The kinds whose friendly text tells the user what to do, such as how to log
// in. An overloaded API needs no hint: its message says so, and Try again is
// next to it.
const hintKinds: readonly ErrorKind[] = ['billing', 'notLoggedIn']

/**
The optional friendly text under the message of the Claude CLI, or an empty
string when there is none.
*/
export const getEntryErrorHint = (entry: Readonly<ClaudeEntry>): string => {
  if (!hintKinds.includes(entry.errorKind) || !entry.errorDetail || entry.errorDetail === entry.error) {
    return ''
  }
  return entry.error
}
