import type { TextBlock, ThinkingBlock, ToolBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import type { StreamState, JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { separate } from '../Separate/Separate.ts'
import { agentToolNames } from '../StreamJsonParser/StreamJsonParser.ts'
import { stringifyInput } from '../StringifyInput/StringifyInput.ts'

const withOutput = (state: StreamState, parentToolUseId: string, text: string): string =>
  // The output is the answer of the main agent. A subagent reports to it.
  parentToolUseId ? state.output : separate(state.output) + text

/**
Adds a text, tool use or thinking block. Other block types leave the state
unchanged. `parentToolUseId` is the Agent tool call whose subagent wrote the
block, or an empty string for the main agent.
*/
const addBlock = (state: StreamState, block: JsonRecord, parentToolUseId: string, now: number, streaming: boolean): StreamState => {
  const type = getString(block, 'type')
  const parent = parentToolUseId ? { parentToolUseId } : {}
  switch (type) {
    case 'redacted_thinking':
    case 'thinking': {
      // Thinking is not part of the answer, so the output stays unchanged. A
      // complete message carries its whole text and no streaming state.
      const thinkingBlock: ThinkingBlock = {
        ...parent,
        redacted: type === 'redacted_thinking',
        startedAt: now,
        streaming,
        text: type === 'thinking' ? getString(block, 'thinking') : '',
        type: 'thinking',
      }
      return { ...state, blocks: [...state.blocks, thinkingBlock] }
    }
    case 'text': {
      const text = getString(block, 'text')
      const textBlock: TextBlock = { ...parent, text, type: 'text' }
      return {
        ...state,
        blocks: [...state.blocks, textBlock],
        output: withOutput(state, parentToolUseId, text),
      }
    }
    case 'tool_use': {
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
      return {
        ...state,
        blocks: [...state.blocks, tool],
        output: withOutput(state, parentToolUseId, `[Tool: ${name}]`),
        toolStartedAt: id && agentToolNames.includes(name) ? { ...state.toolStartedAt, [id]: now } : state.toolStartedAt,
      }
    }
    default:
      return state
  }
}

/**
Adds a text, tool use or thinking block. `parentToolUseId` is the Agent tool call
whose subagent wrote it, or an empty string for the main agent. A streamed block
has a `streamIndex`, so that its deltas find it.
*/
export const appendBlockStart = (state: StreamState, block: JsonRecord, parentToolUseId: string, now: number, streamIndex?: number): StreamState => {
  const next = addBlock(state, block, parentToolUseId, now, streamIndex !== undefined)
  if (next === state || streamIndex === undefined) {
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
