import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

/**
The index of the turn whose prompt Go to Previous Prompt (delta -1) or Go to
Next Prompt (delta 1) moves to, or -1 when there is none. Like the Claude Code
VS Code extension, the first move up from the latest output goes to the
latest prompt. The moves stop at the first and at the latest prompt, so a
move past them stays at that prompt. currentEntryId is the id of the turn of
the prompt that the last move went to, or an empty string.
*/
export const getPromptNavigationTarget = (entries: readonly ClaudeEntry[], currentEntryId: string, delta: number): number => {
  if (entries.length === 0) {
    return -1
  }
  const current = currentEntryId ? entries.findIndex((entry) => entry.id === currentEntryId) : -1
  if (current === -1) {
    // The transcript shows the latest output: nothing is below it.
    return delta < 0 ? entries.length - 1 : -1
  }
  return Math.max(0, Math.min(entries.length - 1, current + delta))
}
