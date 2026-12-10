import type { OutputBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'

export const updateBlock = (
  state: StreamState,
  position: number | undefined,
  update: (block: OutputBlock) => OutputBlock,
): StreamState => {
  if (position === undefined || !state.blocks[position]) {
    return state
  }
  return {
    ...state,
    blocks: state.blocks.map((block, index) =>
      index === position ? update(block) : block,
    ),
  }
}
