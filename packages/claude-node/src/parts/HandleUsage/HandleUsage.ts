import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { getPromptCacheTtl } from '../GetPromptCacheTtl/GetPromptCacheTtl.ts'

export const handleUsage = (
  state: StreamState,
  usage: unknown,
  now: number,
): StreamState => {
  const ttl = getPromptCacheTtl(usage)
  if (ttl === -1) {
    return state
  }
  // Reading the cache refreshes its lifetime. A read without new cache
  // writes does not report the lifetime, so keep the one reported before.
  return {
    ...state,
    promptCacheTtlSeconds: ttl || state.promptCacheTtlSeconds,
    promptCacheUsedAt: now,
  }
}
