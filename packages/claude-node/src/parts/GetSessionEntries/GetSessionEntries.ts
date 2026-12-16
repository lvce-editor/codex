import type { SessionEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type {
  JsonRecord,
  StreamState,
} from '../StreamJsonParser/StreamJsonParser.ts'
import { createStreamState } from '../CreateStreamState/CreateStreamState.ts'
import { getActiveUuids } from '../GetActiveUuids/GetActiveUuids.ts'
import { getPromptText } from '../GetPromptText/GetPromptText.ts'
import { getString } from '../GetString/GetString.ts'
import { handleClaudeEvent } from '../HandleClaudeEvent/HandleClaudeEvent.ts'

interface Turn {
  readonly prompt: string
  readonly record: JsonRecord
  readonly stream: StreamState
}

const getTime = (record: JsonRecord): number => {
  const time = Date.parse(getString(record, 'timestamp'))
  return Number.isFinite(time) ? time : 0
}

const toEntry = (
  { prompt, record, stream }: Readonly<Turn>,
  sessionId: string,
  index: number,
): SessionEntry => {
  const promptId = getString(record, 'uuid')
  return {
    blocks: stream.blocks,
    createdAt: getTime(record),
    error: stream.error,
    errorDetail: '',
    errorKind: stream.error ? 'unknown' : '',
    id: `session-${promptId || index}`,
    messageId: stream.lastMessageId,
    output: stream.output,
    prompt,
    promptId,
    rateLimit: null,
    sessionId,
    status: stream.error ? 'failed' : 'completed',
  }
}

/**
The prompts of a saved session with Claude's replies. The transcript has the
same assistant and user messages as the stream-json output of a run, so they
are read like the output of a run.
*/
export const getSessionEntries = (
  records: readonly JsonRecord[],
  sessionId: string,
): readonly SessionEntry[] => {
  const active = getActiveUuids(records)
  const turns: Turn[] = []
  for (const record of records) {
    const type = getString(record, 'type')
    if (type !== 'user' && type !== 'assistant') {
      continue
    }
    const onBranch = !active || active.has(getString(record, 'uuid'))
    const prompt = getPromptText(record)
    if (prompt) {
      if (onBranch) {
        turns.push({ prompt, record, stream: createStreamState() })
      }
      continue
    }
    const last = turns.length - 1
    const turn = turns[last]
    // Tool results are matched by the id of their tool call, so they are read
    // even when the CLI linked them to another message.
    if (!turn || (type === 'assistant' && !onBranch)) {
      continue
    }
    turns[last] = {
      ...turn,
      stream: handleClaudeEvent(turn.stream, record, getTime(record)),
    }
  }
  return Array.from(turns, (turn, index) => toEntry(turn, sessionId, index))
}
