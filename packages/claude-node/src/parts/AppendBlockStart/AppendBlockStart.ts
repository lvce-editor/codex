import type { ToolBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import type {
  StreamState,
  JsonRecord,
} from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { separate } from '../Separate/Separate.ts'
import { stringifyInput } from '../StringifyInput/StringifyInput.ts'

export const appendBlockStart = (
  state: StreamState,
  block: JsonRecord,
  streamIndex?: number,
): StreamState => {
  const type = getString(block, 'type')
  let next: StreamState
  if (type === 'text') {
    const text = getString(block, 'text')
    next = {
      ...state,
      blocks: [...state.blocks, { text, type: 'text' }],
      output: separate(state.output) + text,
    }
  } else if (type === 'tool_use') {
    const name = getString(block, 'name') || 'tool'
    const tool: ToolBlock = {
      id: getString(block, 'id'),
      input: stringifyInput(block.input),
      name,
      result: '',
      status: 'running',
      type: 'tool',
    }
    next = {
      ...state,
      blocks: [...state.blocks, tool],
      output: `${separate(state.output)}[Tool: ${name}]`,
    }
  } else {
    return state
  }
  if (streamIndex === undefined) {
    return next
  }
  return {
    ...next,
    streamBlocks: {
      ...next.streamBlocks,
      [streamIndex]: next.blocks.length - 1,
    },
  }
}
