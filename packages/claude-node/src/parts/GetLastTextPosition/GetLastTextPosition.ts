import type { StreamState } from '../StreamJsonParser/StreamJsonParser.ts'

export const getLastTextPosition = (state: StreamState): number | undefined => {
  const position = state.blocks.findLastIndex((block) => block.type === 'text')
  return position === -1 ? undefined : position
}
