import type { StreamState, JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { appendBlockStart } from '../AppendBlockStart/AppendBlockStart.ts'
import { getMessageText } from '../GetMessageText/GetMessageText.ts'
import { getString } from '../GetString/GetString.ts'
import { handleContextTokens } from '../HandleContextTokens/HandleContextTokens.ts'
import { handleUsage } from '../HandleUsage/HandleUsage.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
Handles a complete assistant message of the main agent, or of the subagent of
the Agent tool call `parentToolUseId`.
*/
export const handleAssistantMessage = (state: StreamState, message: JsonRecord, apiError: string, now: number, parentToolUseId = ''): StreamState => {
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
  // The complete message has the final usage of a streamed message too.
  const withTokens = parentToolUseId ? state : handleContextTokens(state, message.usage)
  // Without partial messages, the CLI only reports complete assistant messages.
  if (withTokens.streamedMessageIds.includes(getString(message, 'id'))) {
    return withTokens
  }
  const content = Array.isArray(message.content) ? message.content : []
  let next = handleUsage(withTokens, message.usage, now)
  for (const block of content) {
    if (isRecord(block)) {
      next = appendBlockStart(next, block, parentToolUseId, now)
    }
  }
  return next
}
