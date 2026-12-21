import type { OutputBlock, RateLimitInfo } from '../ClaudeTypes/ClaudeTypes.ts'

export interface StreamState {
  /**
  Error code of a synthetic API error message, such as `rate_limit`.
  */
  readonly apiError: string
  /**
  Ids of Agent tool calls whose subagent runs in the background and has not
  finished yet. Their tool result only reports that the subagent started.
  */
  readonly backgroundAgentIds: readonly string[]
  readonly blocks: readonly OutputBlock[]
  /**
  The input, cache and output tokens of the latest request of the main agent,
  0 after a compaction, or -1 while no request reported them.
  */
  readonly contextTokens: number
  /**
  The context window of the model that answers, as the result reports it, or
  0 while it is unknown.
  */
  readonly contextWindow: number
  readonly error: string
  /**
  Whether the CLI answers in fast mode, as its init event reports it, such as
  `on` or `off`, or an empty string while it is unknown.
  */
  readonly fastModeState: string
  readonly hasResult: boolean
  readonly isError: boolean
  /**
  The uuid of the latest assistant message in the session transcript.
  */
  readonly lastMessageId: string
  /**
  The maximum output tokens of the model that answers, as the result reports
  it, or 0 while it is unknown.
  */
  readonly maxOutputTokens: number
  /**
  The model that the CLI answers with, as its init event reports it, such as
  `claude-opus-5-5`, or an empty string while it is unknown.
  */
  readonly model: string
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
  /**
  Position in blocks of each content block of the streamed message, by the
  `parent_tool_use_id` of the message, or an empty string for the main agent.
  Subagents that work in parallel stream their messages at the same time.
  */
  readonly streamBlocks: Readonly<Partial<Record<string, Readonly<Record<number, number>>>>>
  readonly streamedMessageIds: readonly string[]
  /**
  When each Agent tool call started, in milliseconds, to tell how long its
  subagent worked.
  */
  readonly toolStartedAt: Readonly<Partial<Record<string, number>>>
}

export type JsonRecord = Readonly<Record<string, unknown>>

export const isRecord = (value: unknown): value is JsonRecord => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

export const oneHour = 3600

export const fiveMinutes = 300

export const maximumToolResultCharacters = 4000

export const rateLimitStatuses: readonly string[] = ['allowed', 'allowed_warning', 'rejected']

/**
Tools that run a subagent, whose messages have the id of the tool call as
`parent_tool_use_id`. Older versions of the Claude CLI call it Task.
*/
export const agentToolNames: readonly string[] = ['Agent', 'Task']
