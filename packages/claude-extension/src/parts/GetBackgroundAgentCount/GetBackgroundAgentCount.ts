import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'

// The number of subagents that work in the background in the running turn of
// a chat, or 0 when no turn is running.
export const getBackgroundAgentCount = (entries: readonly ClaudeEntry[]): number =>
  entries.findLast((entry) => entry.status === 'running')?.backgroundAgentIds?.length ?? 0
