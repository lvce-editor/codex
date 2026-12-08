export interface StreamState {
  readonly error: string
  readonly isError: boolean
  readonly output: string
  readonly sessionId: string
  readonly streamedMessageIds: readonly string[]
}

export const createStreamState = (): StreamState => ({
  error: '',
  isError: false,
  output: '',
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

const handleAssistantMessage = (
  state: StreamState,
  message: JsonRecord,
): StreamState => {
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
    return state
  }
  const message =
    getString(event, 'result') ||
    getString(event, 'subtype') ||
    'Claude reported an error'
  return { ...state, error: message, isError: true }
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
        ? handleAssistantMessage(withSession, event.message)
        : withSession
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
