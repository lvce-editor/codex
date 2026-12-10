import type {
  StreamState,
  JsonRecord,
} from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { getToolResultText } from '../GetToolResultText/GetToolResultText.ts'
import { maximumToolResultCharacters } from '../StreamJsonParser/StreamJsonParser.ts'
import { updateBlock } from '../UpdateBlock/UpdateBlock.ts'

export const handleToolResult = (
  state: StreamState,
  result: JsonRecord,
): StreamState => {
  const id = getString(result, 'tool_use_id')
  const position = state.blocks.findIndex(
    (block) => block.type === 'tool' && block.id === id,
  )
  const text = getToolResultText(result.content)
  return updateBlock(state, position === -1 ? undefined : position, (block) =>
    block.type === 'tool'
      ? {
          ...block,
          result: text.slice(0, maximumToolResultCharacters),
          status: result.is_error === true ? 'error' : 'done',
        }
      : block,
  )
}
