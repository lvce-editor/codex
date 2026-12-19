import type { RunStatus, ThinkingBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import { getThinkingSeconds } from '../GetThinkingSeconds/GetThinkingSeconds.ts'

/**
The label of a thinking row. It reads "Thinking…" while the turn still streams
the thinking, and "Thought for Ns" once the duration is known. A thinking that
was stopped or has no duration reads "Thought".
*/
export const getThinkingLabel = (block: Readonly<ThinkingBlock>, entryStatus: RunStatus): string => {
  if (entryStatus === 'running' && block.streaming) {
    return 'Thinking…'
  }
  if (block.durationMs === undefined) {
    return 'Thought'
  }
  return `Thought for ${getThinkingSeconds(block.durationMs)}s`
}
