import { minute, timerSlack } from '../PromptCache/PromptCache.ts'

/**
Milliseconds until the indicator changes, or -1 when the cache is cold.
*/
export const getPromptCacheRefreshDelay = (
  expiresAt: number,
  now: number,
): number => {
  if (!expiresAt || expiresAt <= now) {
    return -1
  }
  const remainder = (expiresAt - now) % minute
  return (remainder || minute) + timerSlack
}
