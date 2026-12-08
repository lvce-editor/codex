import type {
  OutputBlock,
  RateLimitInfo,
  RateLimitStatus,
  ToolBlock,
} from '../ClaudeTypes/ClaudeTypes.ts'

export interface StreamState {
  /**
  Error code of a synthetic API error message, such as `rate_limit`.
  */
  readonly apiError: string
  readonly blocks: readonly OutputBlock[]
  readonly error: string
  readonly hasResult: boolean
  readonly isError: boolean
  readonly output: string
  readonly rateLimit: RateLimitInfo | null
  readonly resultApiError: string
  readonly sessionId: string
  // Position in blocks of each content block of the streamed message.
  readonly streamBlocks: Readonly<Record<number, number>>
  readonly streamedMessageIds: readonly string[]
}

export const createStreamState = (): StreamState => ({
  apiError: '',
  blocks: [],
  error: '',
  hasResult: false,
  isError: false,
  output: '',
  rateLimit: null,
  resultApiError: '',
  sessionId: '',
  streamBlocks: {},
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

const maximumToolResultCharacters = 4000

const stringifyInput = (input: unknown): string => {
  if (!isRecord(input) || Object.keys(input).length === 0) {
    return ''
  }
  return JSON.stringify(input)
}

const appendBlockStart = (
  state: StreamState,
  block: JsonRecord,
  streamIndex?: number,
): StreamState => {
  const type = getString(block, 'type')
  let next: StreamState
  if (type === 'text') {
    const text = getString(block, 'text')
    next = {
      ...state,
      blocks: [...state.blocks, { text, type: 'text' }],
      output: separate(state.output) + text,
    }
  } else if (type === 'tool_use') {
    const name = getString(block, 'name') || 'tool'
    const tool: ToolBlock = {
      id: getString(block, 'id'),
      input: stringifyInput(block.input),
      name,
      result: '',
      status: 'running',
      type: 'tool',
    }
    next = {
      ...state,
      blocks: [...state.blocks, tool],
      output: `${separate(state.output)}[Tool: ${name}]`,
    }
  } else {
    return state
  }
  if (streamIndex === undefined) {
    return next
  }
  return {
    ...next,
    streamBlocks: {
      ...next.streamBlocks,
      [streamIndex]: next.blocks.length - 1,
    },
  }
}

const updateBlock = (
  state: StreamState,
  position: number | undefined,
  update: (block: OutputBlock) => OutputBlock,
): StreamState => {
  if (position === undefined || !state.blocks[position]) {
    return state
  }
  return {
    ...state,
    blocks: state.blocks.map((block, index) =>
      index === position ? update(block) : block,
    ),
  }
}

const getLastTextPosition = (state: StreamState): number | undefined => {
  const position = state.blocks.findLastIndex((block) => block.type === 'text')
  return position === -1 ? undefined : position
}

const handleDelta = (
  state: StreamState,
  delta: JsonRecord,
  streamIndex: unknown,
): StreamState => {
  const position =
    typeof streamIndex === 'number'
      ? state.streamBlocks[streamIndex]
      : undefined
  const type = getString(delta, 'type')
  if (type === 'text_delta') {
    const text = getString(delta, 'text')
    const withText = updateBlock(
      state,
      position ?? getLastTextPosition(state),
      (block) =>
        block.type === 'text' ? { ...block, text: block.text + text } : block,
    )
    return { ...withText, output: state.output + text }
  }
  if (type === 'input_json_delta') {
    const json = getString(delta, 'partial_json')
    return updateBlock(state, position, (block) =>
      block.type === 'tool' ? { ...block, input: block.input + json } : block,
    )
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
      return { ...state, streamBlocks: {} }
    }
    return {
      ...state,
      streamBlocks: {},
      streamedMessageIds: [...state.streamedMessageIds, id],
    }
  }
  if (type === 'content_block_start' && isRecord(event.content_block)) {
    const index = typeof event.index === 'number' ? event.index : undefined
    return appendBlockStart(state, event.content_block, index)
  }
  if (type === 'content_block_delta' && isRecord(event.delta)) {
    return handleDelta(state, event.delta, event.index)
  }
  return state
}

const getToolResultText = (content: unknown): string => {
  if (typeof content === 'string') {
    return content
  }
  if (!Array.isArray(content)) {
    return ''
  }
  return content
    .filter(isRecord)
    .map((part) => getString(part, 'text'))
    .filter(Boolean)
    .join('\n')
}

const handleToolResult = (
  state: StreamState,
  result: JsonRecord,
): StreamState => {
  const id = getString(result, 'tool_use_id')
  const position = state.blocks.findIndex(
    (block) => block.type === 'tool' && block.id === id,
  )
  const text = getToolResultText(result.content)
  return updateBlock(state, position === -1 ? undefined : position, (block) =>
    block.type === 'tool'
      ? {
          ...block,
          result: text.slice(0, maximumToolResultCharacters),
          status: result.is_error === true ? 'error' : 'done',
        }
      : block,
  )
}

const handleUserMessage = (
  state: StreamState,
  message: JsonRecord,
): StreamState => {
  const content = Array.isArray(message.content) ? message.content : []
  let next = state
  for (const part of content) {
    if (isRecord(part) && getString(part, 'type') === 'tool_result') {
      next = handleToolResult(next, part)
    }
  }
  return next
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
    case 'user':
      return isRecord(event.message)
        ? handleUserMessage(withSession, event.message)
        : withSession
    default:
      return withSession
  }
}
