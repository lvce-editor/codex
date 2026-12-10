import type { RateLimits, RateLimitWindow } from '../CodexTypes/CodexTypes.ts'
import type { RateLimitRow } from '../RateLimitDisplay/RateLimitDisplay.ts'
import { toRow } from '../ToRow/ToRow.ts'

export const getRateLimitRows = (
  rateLimits: Readonly<RateLimits>,
  now: number = Date.now(),
): readonly RateLimitRow[] =>
  [rateLimits.primary, rateLimits.secondary]
    .filter((window): window is RateLimitWindow => Boolean(window))
    .map((window) => toRow(window, now))
