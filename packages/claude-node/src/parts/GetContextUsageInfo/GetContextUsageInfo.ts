import type { ContextUsageInfo } from '../ClaudeTypes/ClaudeTypes.ts'
import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'

export const getContextUsageInfo = (state: StreamState): ContextUsageInfo | null => {
  if (state.contextTokens < 0 && !state.contextWindow) {
    return null
  }
  return {
    contextWindow: state.contextWindow,
    maxOutputTokens: state.maxOutputTokens,
    usedTokens: state.contextTokens,
  }
}
