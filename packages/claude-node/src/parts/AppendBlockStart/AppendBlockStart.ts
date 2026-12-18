import type { TextBlock, ToolBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import type { StreamState, JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { separate } from '../Separate/Separate.ts'
import { agentToolNames } from '../StreamJsonParser/StreamJsonParser.ts'
import { stringifyInput } from '../StringifyInput/StringifyInput.ts'

const withOutput = (state: StreamState, parentToolUseId: string, text: string): string =>
  // The output is the answer of the main agent. A subagent reports to it.
  parentToolUseId ? state.output : separate(state.output) + text

/**
Adds a text or tool use block. `parentToolUseId` is the Agent tool call whose
subagent wrote it, or an empty string for the main agent.
*/
export const appendBlockStart = (state: StreamState, block: JsonRecord, parentToolUseId: string, now: number, streamIndex?: number): StreamState => {
  const type = getString(block, 'type')
  const parent = parentToolUseId ? { parentToolUseId } : {}
  let next: StreamState
  if (type === 'text') {
    const text = getString(block, 'text')
    const textBlock: TextBlock = { ...parent, text, type: 'text' }
    next = {
      ...state,
      blocks: [...state.blocks, textBlock],
      output: withOutput(state, parentToolUseId, text),
    }
  } else if (type === 'tool_use') {
    const name = getString(block, 'name') || 'tool'
    const id = getString(block, 'id')
    const tool: ToolBlock = {
      id,
      input: stringifyInput(block.input),
      name,
      ...parent,
      result: '',
      status: 'running',
      type: 'tool',
    }
    next = {
      ...state,
      blocks: [...state.blocks, tool],
      output: withOutput(state, parentToolUseId, `[Tool: ${name}]`),
      toolStartedAt: id && agentToolNames.includes(name) ? { ...state.toolStartedAt, [id]: now } : state.toolStartedAt,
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
      [parentToolUseId]: {
        ...next.streamBlocks[parentToolUseId],
        [streamIndex]: next.blocks.length - 1,
      },
    },
  }
}
