import type { StreamState, JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { appendBlockStart } from '../AppendBlockStart/AppendBlockStart.ts'
import { getString } from '../GetString/GetString.ts'
import { handleDelta } from '../HandleDelta/HandleDelta.ts'
import { handleUsage } from '../HandleUsage/HandleUsage.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { updateBlock } from '../UpdateBlock/UpdateBlock.ts'

/**
Handles a partial message of the main agent, or of the subagent of the Agent
tool call `parentToolUseId`. Each agent numbers the content blocks of its
messages from 0, so a new message only resets the positions of its own agent.
*/
export const handleStreamEvent = (state: StreamState, event: JsonRecord, now: number, parentToolUseId = ''): StreamState => {
  const type = getString(event, 'type')
  if (type === 'message_start' && isRecord(event.message)) {
    // The API reports the cache usage of a request when its response starts.
    const withUsage = handleUsage(state, event.message.usage, now)
    const id = getString(event.message, 'id')
    const streamBlocks = { ...withUsage.streamBlocks, [parentToolUseId]: {} }
    if (!id) {
      return { ...withUsage, streamBlocks }
    }
    return {
      ...withUsage,
      streamBlocks,
      streamedMessageIds: [...withUsage.streamedMessageIds, id],
    }
  }
  if (type === 'content_block_start' && isRecord(event.content_block)) {
    const index = typeof event.index === 'number' ? event.index : undefined
    return appendBlockStart(state, event.content_block, parentToolUseId, now, index)
  }
  if (type === 'content_block_stop') {
    // The end of a thinking block gives its duration. Other blocks have none.
    const index = typeof event.index === 'number' ? event.index : undefined
    const position = index === undefined ? undefined : state.streamBlocks[parentToolUseId]?.[index]
    return updateBlock(state, position, (block) =>
      block.type === 'thinking' ? { ...block, durationMs: Math.max(0, now - block.startedAt), streaming: false } : block,
    )
  }
  if (type === 'content_block_delta' && isRecord(event.delta)) {
    return handleDelta(state, event.delta, event.index, parentToolUseId)
  }
  return state
}
