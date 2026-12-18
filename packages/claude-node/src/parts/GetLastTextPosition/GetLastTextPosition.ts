import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'

/**
The position of the latest text block of the main agent, or of the subagent of
the Agent tool call `parentToolUseId`.
*/
export const getLastTextPosition = (state: StreamState, parentToolUseId = ''): number | undefined => {
  const position = state.blocks.findLastIndex((block) => block.type === 'text' && (block.parentToolUseId || '') === parentToolUseId)
  return position === -1 ? undefined : position
}
