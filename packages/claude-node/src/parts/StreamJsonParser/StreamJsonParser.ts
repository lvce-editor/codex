import type {
  RateLimitInfo,
  RateLimitStatus,
} from '../ClaudeTypes/ClaudeTypes.ts'

export interface StreamState {
  /**
  Error code of a synthetic API error message, such as `rate_limit`.
  */
  readonly apiError: string
  readonly error: string
  readonly hasResult: boolean
  readonly isError: boolean
  readonly output: string
  readonly rateLimit: RateLimitInfo | null
  readonly resultApiError: string
  readonly sessionId: string
  readonly streamedMessageIds: readonly string[]
}

export const createStreamState = (): StreamState => ({
  apiError: '',
  error: '',
  hasResult: false,
  isError: false,
  output: '',
  rateLimit: null,
  resultApiError: '',
  sessionId: '',
  streamedMessageIds: [],
})

type JsonRecord = Readonly<Record<string, unknown>>

const isRecord = (value: unknown): value is JsonRecord =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const getString = (record: JsonRecord, key: string): string => {
  const value = record[key]
  return typeof value === 'string' ? value : ''
}

const separate = (output: string): string => {
  if (!output || output.endsWith('\n\n')) {
    return output
  }
  return output.endsWith('\n') ? `${output}\n` : `${output}\n\n`
}

const appendBlockStart = (
  state: StreamState,
  block: JsonRecord,
): StreamState => {
  const type = getString(block, 'type')
  if (type === 'text') {
    return {
      ...state,
      output: separate(state.output) + getString(block, 'text'),
    }
  }
  if (type === 'tool_use') {
    const name = getString(block, 'name') || 'tool'
    return { ...state, output: `${separate(state.output)}[Tool: ${name}]` }
  }
  return state
}

const handleStreamEvent = (
  state: StreamState,
  event: JsonRecord,
): StreamState => {
  const type = getString(event, 'type')
  if (type === 'message_start' && isRecord(event.message)) {
    const id = getString(event.message, 'id')
    if (!id) {
      return state
    }
    return {
      ...state,
      streamedMessageIds: [...state.streamedMessageIds, id],
    }
  }
  if (type === 'content_block_start' && isRecord(event.content_block)) {
    return appendBlockStart(state, event.content_block)
  }
  if (type === 'content_block_delta' && isRecord(event.delta)) {
    if (getString(event.delta, 'type') !== 'text_delta') {
      return state
    }
    return { ...state, output: state.output + getString(event.delta, 'text') }
  }
  return state
}

const getMessageText = (message: JsonRecord): string => {
  const content = Array.isArray(message.content) ? message.content : []
  return content
    .filter(isRecord)
    .map((block) => getString(block, 'text'))
    .join('')
}

const handleAssistantMessage = (
  state: StreamState,
  message: JsonRecord,
  apiError: string,
): StreamState => {
  // The CLI reports API failures (not logged in, usage limit, ...) as a
  // synthetic assistant message with a top-level error code. Keep that text
  // out of the transcript; the view shows it as an error instead.
  if (apiError) {
    return {
      ...state,
      apiError,
      error: state.error || getMessageText(message),
    }
  }
  // Without partial messages, the CLI only reports complete assistant messages.
  if (state.streamedMessageIds.includes(getString(message, 'id'))) {
    return state
  }
  const content = Array.isArray(message.content) ? message.content : []
  let next = state
  for (const block of content) {
    if (isRecord(block)) {
      next = appendBlockStart(next, block)
    }
  }
  return next
}

const handleResult = (state: StreamState, event: JsonRecord): StreamState => {
  if (event.is_error !== true) {
    return { ...state, hasResult: true }
  }
  const message =
    getString(event, 'result') ||
    state.error ||
    getString(event, 'subtype') ||
    'Claude reported an error'
  return {
    ...state,
    error: message,
    hasResult: true,
    isError: true,
    resultApiError: getString(event, 'api_error'),
  }
}

const rateLimitStatuses: readonly string[] = [
  'allowed',
  'allowed_warning',
  'rejected',
]

const getNumber = (
  record: JsonRecord,
  key: string,
  fallback: number,
): number => {
  const value = record[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

export const parseRateLimitInfo = (value: unknown): RateLimitInfo | null => {
  if (!isRecord(value)) {
    return null
  }
  const status = getString(value, 'status')
  if (!rateLimitStatuses.includes(status)) {
    return null
  }
  const utilization = getNumber(value, 'utilization', -1)
  return {
    rateLimitType: getString(value, 'rateLimitType'),
    resetsAt: getNumber(value, 'resetsAt', 0),
    status: status as RateLimitStatus,
    // Accept both a 0-1 fraction and a 0-100 percentage.
    utilization:
      utilization > 0 && utilization <= 1 ? utilization * 100 : utilization,
  }
}

const handleRateLimitEvent = (
  state: StreamState,
  event: JsonRecord,
): StreamState => {
  const rateLimit = parseRateLimitInfo(event.rate_limit_info)
  return rateLimit ? { ...state, rateLimit } : state
}

export const handleClaudeEvent = (
  state: StreamState,
  event: unknown,
): StreamState => {
  if (!isRecord(event)) {
    return state
  }
  const sessionId = getString(event, 'session_id')
  const withSession =
    sessionId && sessionId !== state.sessionId ? { ...state, sessionId } : state
  switch (getString(event, 'type')) {
    case 'assistant':
      return isRecord(event.message)
        ? handleAssistantMessage(
            withSession,
            event.message,
            getString(event, 'error'),
          )
        : withSession
    case 'rate_limit_event':
      return handleRateLimitEvent(withSession, event)
    case 'result':
      return handleResult(withSession, event)
    case 'stream_event':
      return isRecord(event.event)
        ? handleStreamEvent(withSession, event.event)
        : withSession
    default:
      return withSession
  }
}
