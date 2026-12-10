import type { PromptCacheInfo } from '../ClaudeTypes/ClaudeTypes.ts'
import { defaultPromptCacheTtlSeconds } from '../PromptCache/PromptCache.ts'

/**
When the prompt cache of the conversation expires, in milliseconds of this
worker's clock.
*/
export const getPromptCacheExpiresAt = (
  info: Readonly<PromptCacheInfo>,
  ttlSeconds: number,
  now: number,
): number =>
  now - info.ageMs + (ttlSeconds || defaultPromptCacheTtlSeconds) * 1000
