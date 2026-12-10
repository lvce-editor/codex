import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { handleAssistantMessage } from '../HandleAssistantMessage/HandleAssistantMessage.ts'
import { handleRateLimitEvent } from '../HandleRateLimitEvent/HandleRateLimitEvent.ts'
import { handleResult } from '../HandleResult/HandleResult.ts'
import { handleStreamEvent } from '../HandleStreamEvent/HandleStreamEvent.ts'
import { handleUserMessage } from '../HandleUserMessage/HandleUserMessage.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

// Remembers the latest assistant message that a fork can resume up to. API
// errors are reported as synthetic messages, which are not kept.
const withMessageId = (
  state: StreamState,
  event: Readonly<Record<string, unknown>>,
): StreamState => {
  const uuid = getString(event, 'uuid')
  if (!uuid || getString(event, 'error') || uuid === state.lastMessageId) {
    return state
  }
  return { ...state, lastMessageId: uuid }
}

export const handleClaudeEvent = (
  state: StreamState,
  event: unknown,
  now: number = Date.now(),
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
            withMessageId(withSession, event),
            event.message,
            getString(event, 'error'),
            now,
          )
        : withSession
    case 'rate_limit_event':
      return handleRateLimitEvent(withSession, event)
    case 'result':
      return handleResult(withSession, event)
    case 'stream_event':
      return isRecord(event.event)
        ? handleStreamEvent(withSession, event.event, now)
        : withSession
    case 'user':
      return isRecord(event.message)
        ? handleUserMessage(withSession, event.message)
        : withSession
    default:
      return withSession
  }
}
