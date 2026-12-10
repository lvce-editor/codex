import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { handleAssistantMessage } from '../HandleAssistantMessage/HandleAssistantMessage.ts'
import { handleRateLimitEvent } from '../HandleRateLimitEvent/HandleRateLimitEvent.ts'
import { handleResult } from '../HandleResult/HandleResult.ts'
import { handleStreamEvent } from '../HandleStreamEvent/HandleStreamEvent.ts'
import { handleUserMessage } from '../HandleUserMessage/HandleUserMessage.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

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
            withSession,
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
