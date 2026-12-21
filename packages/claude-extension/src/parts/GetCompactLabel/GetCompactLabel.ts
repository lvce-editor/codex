import type { CompactBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import { formatTokenCount } from '../FormatTokenCount/FormatTokenCount.ts'

/**
The label of a compaction separator, like in the Claude Code VS Code
extension, such as "Compacted · manual · from 36k tokens". The trigger and the
token count are left out when the CLI did not report them.
*/
export const getCompactLabel = (block: Readonly<CompactBlock>): string => {
  const parts = ['Compacted']
  if (block.trigger) {
    parts.push(block.trigger)
  }
  if (block.preTokens > 0) {
    parts.push(`from ${formatTokenCount(block.preTokens)} tokens`)
  }
  return parts.join(' · ')
}
