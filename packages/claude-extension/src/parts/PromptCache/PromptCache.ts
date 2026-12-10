import type { PromptCacheInfo } from '../ClaudeTypes/ClaudeTypes.ts'

/**
The lifetime of Anthropic's prompt cache when the CLI did not report one.
*/
export const defaultPromptCacheTtlSeconds = 300

const minute = 60_000

// Rerender slightly after the label changes, so it is not shown one minute
// too long because a timer fired early.
const timerSlack = 50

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

export interface PromptCacheStatus {
  /**
  For example "41m".
  */
  readonly label: string
  /**
  For example "Prompt cache warm, about 41 min left.".
  */
  readonly title: string
}

const getMinutesLeft = (expiresAt: number, now: number): number =>
  Math.ceil((expiresAt - now) / minute)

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
