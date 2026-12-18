import type { ToolBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import { parseInput } from '../ParseInput/ParseInput.ts'

/**
The new content of a file that the Write tool creates or overwrites. Missing
for other tools and while the input of the tool call is still streaming.
*/
export const getWriteContent = (block: Readonly<ToolBlock>): string | undefined => {
  if (block.name !== 'Write') {
    return undefined
  }
  const { content } = parseInput(block.input)
  return typeof content === 'string' ? content : undefined
}
