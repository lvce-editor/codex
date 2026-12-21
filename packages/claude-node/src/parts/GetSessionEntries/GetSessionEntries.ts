import type { SessionEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord, StreamState } from '../StreamJsonParser/StreamJsonParser.ts'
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

const toEntry = ({ prompt, record, stream }: Readonly<Turn>, sessionId: string, index: number): SessionEntry => {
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

const isCompactRecord = (record: JsonRecord): boolean =>
  (getString(record, 'type') === 'system' && getString(record, 'subtype') === 'compact_boundary') ||
  (getString(record, 'type') === 'user' && record.isCompactSummary === true)

const applyRecords = (stream: StreamState, records: readonly JsonRecord[]): StreamState => {
  let next = stream
  for (const record of records) {
    next = handleClaudeEvent(next, record, getTime(record))
  }
  return next
}

/**
How a record of the transcript is read: as part of a compaction, as the prompt
that starts a turn, as a reply of Claude, as a tool result, or not at all.
*/
type RecordKind = 'compact' | 'prompt' | 'reply' | 'result' | 'skip'

const getRecordKind = (record: JsonRecord, onBranch: boolean): RecordKind => {
  if (isCompactRecord(record)) {
    return onBranch ? 'compact' : 'skip'
  }
  const type = getString(record, 'type')
  if (type === 'assistant') {
    return onBranch ? 'reply' : 'skip'
  }
  if (type !== 'user') {
    return 'skip'
  }
  if (getPromptText(record)) {
    return onBranch ? 'prompt' : 'skip'
  }
  // Tool results are matched by the id of their tool call, so they are read
  // even when the CLI linked them to another message.
  return 'result'
}

/**
The prompts of a saved session with Claude's replies. The transcript has the
same assistant and user messages as the stream-json output of a run, so they
are read like the output of a run.

The transcript saves a compaction, its boundary and summary, before the /compact
prompt that started it, and an automatic compaction before the reply that it
continues. So a compaction waits for the next prompt or reply, and is shown in
that turn, like during a run.
*/
export const getSessionEntries = (records: readonly JsonRecord[], sessionId: string): readonly SessionEntry[] => {
  const active = getActiveUuids(records)
  const turns: Turn[] = []
  let compactRecords: readonly JsonRecord[] = []
  const updateLastTurn = (added: readonly JsonRecord[]): void => {
    const last = turns.length - 1
    const turn = turns.at(last)
    if (turn && added.length > 0) {
      turns[last] = { ...turn, stream: applyRecords(turn.stream, added) }
    }
  }
  const readRecord = (record: JsonRecord): void => {
    switch (getRecordKind(record, !active || active.has(getString(record, 'uuid')))) {
      case 'compact':
        compactRecords = [...compactRecords, record]
        return
      case 'prompt':
        turns.push({ prompt: getPromptText(record), record, stream: applyRecords(createStreamState(), compactRecords) })
        compactRecords = []
        return
      case 'reply':
        updateLastTurn([...compactRecords, record])
        compactRecords = []
        return
      case 'result':
        updateLastTurn([record])
        return
      default:
    }
  }
  for (const record of records) {
    readRecord(record)
  }
  // A compaction at the end of the transcript belongs to the latest turn.
  updateLastTurn(compactRecords)
  return Array.from(turns, (turn, index) => toEntry(turn, sessionId, index))
}
