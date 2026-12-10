import type { PromptCacheInfo } from '../ClaudeTypes/ClaudeTypes.ts'
import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'

export const getPromptCacheInfo = (
  state: StreamState,
  now: number,
): PromptCacheInfo | null => {
  if (!state.promptCacheUsedAt) {
    return null
  }
  return {
    ageMs: Math.max(0, now - state.promptCacheUsedAt),
    ttlSeconds: state.promptCacheTtlSeconds,
  }
}
