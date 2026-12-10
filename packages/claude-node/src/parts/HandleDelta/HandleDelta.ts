import type {
  StreamState,
  JsonRecord,
} from '../StreamJsonParser/StreamJsonParser.ts'
import { getLastTextPosition } from '../GetLastTextPosition/GetLastTextPosition.ts'
import { getString } from '../GetString/GetString.ts'
import { updateBlock } from '../UpdateBlock/UpdateBlock.ts'

export const handleDelta = (
  state: StreamState,
  delta: JsonRecord,
  streamIndex: unknown,
): StreamState => {
  const position =
    typeof streamIndex === 'number'
      ? state.streamBlocks[streamIndex]
      : undefined
  const type = getString(delta, 'type')
  if (type === 'text_delta') {
    const text = getString(delta, 'text')
    const withText = updateBlock(
      state,
      position ?? getLastTextPosition(state),
      (block) =>
        block.type === 'text' ? { ...block, text: block.text + text } : block,
    )
    return { ...withText, output: state.output + text }
  }
  if (type === 'input_json_delta') {
    const json = getString(delta, 'partial_json')
    return updateBlock(state, position, (block) =>
      block.type === 'tool' ? { ...block, input: block.input + json } : block,
    )
  }
  return state
}
