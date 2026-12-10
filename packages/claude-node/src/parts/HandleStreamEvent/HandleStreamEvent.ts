import type {
  StreamState,
  JsonRecord,
} from '../StreamJsonParser/StreamJsonParser.ts'
import { appendBlockStart } from '../AppendBlockStart/AppendBlockStart.ts'
import { getString } from '../GetString/GetString.ts'
import { handleDelta } from '../HandleDelta/HandleDelta.ts'
import { handleUsage } from '../HandleUsage/HandleUsage.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const handleStreamEvent = (
  state: StreamState,
  event: JsonRecord,
  now: number,
): StreamState => {
  const type = getString(event, 'type')
  if (type === 'message_start' && isRecord(event.message)) {
    // The API reports the cache usage of a request when its response starts.
    const withUsage = handleUsage(state, event.message.usage, now)
    const id = getString(event.message, 'id')
    if (!id) {
      return { ...withUsage, streamBlocks: {} }
    }
    return {
      ...withUsage,
      streamBlocks: {},
      streamedMessageIds: [...withUsage.streamedMessageIds, id],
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
