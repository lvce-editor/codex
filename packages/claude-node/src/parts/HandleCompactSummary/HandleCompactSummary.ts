import type { JsonRecord, StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { updateBlock } from '../UpdateBlock/UpdateBlock.ts'

const getSummaryText = (content: unknown): string => {
  if (typeof content === 'string') {
    return content.trim()
  }
  if (!Array.isArray(content)) {
    return ''
  }
  return content
    .filter((part: unknown) => isRecord(part) && getString(part, 'type') === 'text')
    .map((part: JsonRecord) => getString(part, 'text').trim())
    .filter(Boolean)
    .join('\n\n')
}

/**
Handles the user message that holds the summary of a compaction, which has
`isCompactSummary` set. The summary belongs to the latest compact block that
has none yet. A summary without a compact block is ignored.
*/
export const handleCompactSummary = (state: StreamState, message: JsonRecord): StreamState => {
  const summary = getSummaryText(message.content)
  if (!summary) {
    return state
  }
  const position = state.blocks.findLastIndex((block) => block.type === 'compact')
  return updateBlock(state, position === -1 ? undefined : position, (block) =>
    block.type === 'compact' && !block.summary ? { ...block, summary } : block,
  )
}
