import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { handleAssistantMessage } from '../HandleAssistantMessage/HandleAssistantMessage.ts'
import { handleInitEvent } from '../HandleInitEvent/HandleInitEvent.ts'
import { handleRateLimitEvent } from '../HandleRateLimitEvent/HandleRateLimitEvent.ts'
import { handleResult } from '../HandleResult/HandleResult.ts'
import { handleStreamEvent } from '../HandleStreamEvent/HandleStreamEvent.ts'
import { handleTaskEvent } from '../HandleTaskEvent/HandleTaskEvent.ts'
import { handleUserMessage } from '../HandleUserMessage/HandleUserMessage.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

// Remembers the latest assistant message that a fork can resume up to. API
// errors are reported as synthetic messages, which are not kept. Messages of
// subagents are saved apart from the session, so a fork cannot resume there.
const withMessageId = (state: StreamState, event: Readonly<Record<string, unknown>>): StreamState => {
  const uuid = getString(event, 'uuid')
  if (!uuid || getString(event, 'error') || getString(event, 'parent_tool_use_id') || uuid === state.lastMessageId) {
    return state
  }
  return { ...state, lastMessageId: uuid }
}

export const handleClaudeEvent = (state: StreamState, event: unknown, now: number = Date.now()): StreamState => {
  if (!isRecord(event)) {
    return state
  }
  const sessionId = getString(event, 'session_id')
  const withSession = sessionId && sessionId !== state.sessionId ? { ...state, sessionId } : state
  // Events of a subagent have the id of the Agent tool call that started it.
  const parentToolUseId = getString(event, 'parent_tool_use_id')
  switch (getString(event, 'type')) {
    case 'assistant':
      return isRecord(event.message)
        ? handleAssistantMessage(withMessageId(withSession, event), event.message, getString(event, 'error'), now, parentToolUseId)
        : withSession
    case 'rate_limit_event':
      return handleRateLimitEvent(withSession, event)
    case 'result':
      return handleResult(withSession, event)
    case 'stream_event':
      return isRecord(event.event) ? handleStreamEvent(withSession, event.event, now, parentToolUseId) : withSession
    case 'system':
      switch (getString(event, 'subtype')) {
        case 'compact_boundary':
          // A compacted conversation starts with an empty context again.
          return { ...withSession, contextTokens: 0 }
        case 'init':
          return handleInitEvent(withSession, event)
        default:
          return handleTaskEvent(withSession, event, now)
      }
    case 'user':
      return isRecord(event.message) ? handleUserMessage(withSession, event.message, now, event.tool_use_result) : withSession
    default:
      return withSession
  }
}
