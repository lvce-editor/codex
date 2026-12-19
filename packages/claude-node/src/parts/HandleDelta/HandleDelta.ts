import type { StreamState, JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getLastTextPosition } from '../GetLastTextPosition/GetLastTextPosition.ts'
import { getString } from '../GetString/GetString.ts'
import { updateBlock } from '../UpdateBlock/UpdateBlock.ts'

export const handleDelta = (state: StreamState, delta: JsonRecord, streamIndex: unknown, parentToolUseId = ''): StreamState => {
  const position = typeof streamIndex === 'number' ? state.streamBlocks[parentToolUseId]?.[streamIndex] : undefined
  const type = getString(delta, 'type')
  if (type === 'text_delta') {
    const text = getString(delta, 'text')
    const withText = updateBlock(state, position ?? getLastTextPosition(state, parentToolUseId), (block) =>
      block.type === 'text' ? { ...block, text: block.text + text } : block,
    )
    // The output is the answer of the main agent.
    return parentToolUseId ? withText : { ...withText, output: state.output + text }
  }
  if (type === 'thinking_delta') {
    // The thinking is not part of the answer, so the output stays unchanged.
    const thinking = getString(delta, 'thinking')
    return updateBlock(state, position, (block) => (block.type === 'thinking' ? { ...block, text: block.text + thinking } : block))
  }
  if (type === 'input_json_delta') {
    const json = getString(delta, 'partial_json')
    return updateBlock(state, position, (block) => (block.type === 'tool' ? { ...block, input: block.input + json } : block))
  }
  return state
}
