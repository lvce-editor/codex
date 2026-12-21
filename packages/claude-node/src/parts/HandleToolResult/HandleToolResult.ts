import type { ToolStatus } from '../ClaudeTypes/ClaudeTypes.ts'
import type { StreamState, JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { getStructuredPatchPosition } from '../GetStructuredPatchPosition/GetStructuredPatchPosition.ts'
import { getToolFailure } from '../GetToolFailure/GetToolFailure.ts'
import { getToolResultText } from '../GetToolResultText/GetToolResultText.ts'
import { maximumToolResultCharacters } from '../StreamJsonParser/StreamJsonParser.ts'
import { updateBlock } from '../UpdateBlock/UpdateBlock.ts'

/**
`toolUseResult` is the `tool_use_result` of the user event that holds the
result, when that event has only this one result.
*/
export const handleToolResult = (state: StreamState, result: JsonRecord, now: number, toolUseResult?: unknown): StreamState => {
  const id = getString(result, 'tool_use_id')
  const position = state.blocks.findIndex((block) => block.type === 'tool' && block.id === id)
  const text = getToolResultText(result.content)
  const isError = result.is_error === true
  // The result of an Agent tool call whose subagent works in the background
  // only reports that it started. The subagent reports when it finishes.
  const inBackground = !isError && state.backgroundAgentIds.includes(id)
  const startedAt = state.toolStartedAt[id]
  let status: ToolStatus = 'done'
  if (isError) {
    status = 'error'
  } else if (inBackground) {
    status = 'running'
  }
  return updateBlock(state, position === -1 ? undefined : position, (block) => {
    if (block.type !== 'tool') {
      return block
    }
    const failure = getToolFailure(block.name, text, isError)
    const editPosition = !isError && block.name === 'Edit' ? getStructuredPatchPosition(toolUseResult) : undefined
    return {
      ...block,
      ...(startedAt !== undefined && !inBackground && { durationMs: Math.max(0, now - startedAt) }),
      ...(failure && { failure }),
      ...(editPosition && { editPosition }),
      result: text.slice(0, maximumToolResultCharacters),
      status,
    }
  })
}
