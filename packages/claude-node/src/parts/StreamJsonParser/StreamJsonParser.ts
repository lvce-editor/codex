import type { OutputBlock, RateLimitInfo } from '../ClaudeTypes/ClaudeTypes.ts'

export interface StreamState {
  /**
  Error code of a synthetic API error message, such as `rate_limit`.
  */
  readonly apiError: string
  readonly blocks: readonly OutputBlock[]
  readonly error: string
  readonly hasResult: boolean
  readonly isError: boolean
  /**
  The uuid of the latest assistant message in the session transcript.
  */
  readonly lastMessageId: string
  readonly output: string
  /**
  The prompt cache lifetime in seconds, or 0 when unknown.
  */
  readonly promptCacheTtlSeconds: number
  /**
  Time in milliseconds of the latest API response that read or wrote the
  prompt cache, or 0 when no response used it.
  */
  readonly promptCacheUsedAt: number
  readonly rateLimit: RateLimitInfo | null
  readonly resultApiError: string
  readonly sessionId: string
  // Position in blocks of each content block of the streamed message.
  readonly streamBlocks: Readonly<Record<number, number>>
  readonly streamedMessageIds: readonly string[]
}

export type JsonRecord = Readonly<Record<string, unknown>>

export const isRecord = (value: unknown): value is JsonRecord =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

export const oneHour = 3600

export const fiveMinutes = 300

export const maximumToolResultCharacters = 4000

export const rateLimitStatuses: readonly string[] = [
  'allowed',
  'allowed_warning',
  'rejected',
]
