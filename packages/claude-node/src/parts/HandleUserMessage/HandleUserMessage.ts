import type { StreamState, JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { handleToolResult } from '../HandleToolResult/HandleToolResult.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const handleUserMessage = (state: StreamState, message: JsonRecord, now: number): StreamState => {
  const content = Array.isArray(message.content) ? message.content : []
  let next = state
  for (const part of content) {
    if (isRecord(part) && getString(part, 'type') === 'tool_result') {
      next = handleToolResult(next, part, now)
    }
  }
  return next
}
