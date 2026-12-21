import type { CompactBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord, StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
import { getNumber } from '../GetNumber/GetNumber.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

const getMetadata = (event: JsonRecord): JsonRecord => {
  if (isRecord(event.compact_metadata)) {
    return event.compact_metadata
  }
  return isRecord(event.compactMetadata) ? event.compactMetadata : {}
}

/**
Handles the `compact_boundary` system event of the Claude CLI, which it writes
after it compacted the conversation, such as `{ type: 'system', subtype:
'compact_boundary', compact_metadata: { trigger: 'manual', pre_tokens: 36000 }
}`. Session transcripts save the same metadata as `compactMetadata` with
`preTokens`. It adds a compact block, whose summary follows as a user message.
*/
export const handleCompactBoundary = (state: StreamState, event: JsonRecord): StreamState => {
  const metadata = getMetadata(event)
  const trigger = getString(metadata, 'trigger')
  const preTokens = getNumber(metadata, 'pre_tokens', getNumber(metadata, 'preTokens', 0))
  const block: CompactBlock = {
    preTokens: Math.max(0, Math.round(preTokens)),
    summary: '',
    trigger: trigger === 'manual' || trigger === 'auto' ? trigger : '',
    type: 'compact',
  }
  return { ...state, blocks: [...state.blocks, block] }
}
