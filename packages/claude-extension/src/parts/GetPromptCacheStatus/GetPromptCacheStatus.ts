import type { PromptCacheStatus } from '../PromptCache/PromptCache.ts'
import { getMinutesLeft } from '../GetMinutesLeft/GetMinutesLeft.ts'

/**
The prompt cache indicator in the composer, or undefined when the cache is
cold.
*/
export const getPromptCacheStatus = (
  expiresAt: number,
  now: number,
): PromptCacheStatus | undefined => {
  if (!expiresAt || expiresAt <= now) {
    return undefined
  }
  const minutes = getMinutesLeft(expiresAt, now)
  return {
    label: `${minutes}m`,
    title: `Prompt cache warm, about ${minutes} min left.`,
  }
}
