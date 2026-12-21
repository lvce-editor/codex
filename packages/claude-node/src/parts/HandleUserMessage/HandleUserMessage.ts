import type { StreamState, JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { handleToolResult } from '../HandleToolResult/HandleToolResult.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
`toolUseResult` is the `tool_use_result` of the user event. It describes the
result of a single tool call, so it is passed only when the event has one result.
*/
export const handleUserMessage = (state: StreamState, message: JsonRecord, now: number, toolUseResult?: unknown): StreamState => {
  const content = Array.isArray(message.content) ? message.content : []
  const results = content.filter((part: unknown) => isRecord(part) && getString(part, 'type') === 'tool_result')
  let next = state
  for (const part of results) {
    next = handleToolResult(next, part, now, results.length === 1 ? toolUseResult : undefined)
  }
  return next
}
