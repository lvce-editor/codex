import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { getNumber } from '../GetNumber/GetNumber.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
Remembers the tokens of a request of the main agent, like the Claude Code VS
Code extension: its input, cache and output tokens fill the context window.
Usage without input tokens, such as the usage of a message delta, is ignored.
*/
export const handleContextTokens = (state: StreamState, usage: unknown): StreamState => {
  if (!isRecord(usage) || typeof usage.input_tokens !== 'number') {
    return state
  }
  const tokens =
    getNumber(usage, 'input_tokens', 0) +
    getNumber(usage, 'cache_creation_input_tokens', 0) +
    getNumber(usage, 'cache_read_input_tokens', 0) +
    getNumber(usage, 'output_tokens', 0)
  if (tokens === state.contextTokens) {
    return state
  }
  return { ...state, contextTokens: tokens }
}
