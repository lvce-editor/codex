// cspell:ignore Sidechain

import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

const isMessage = (record: JsonRecord): boolean => {
  const type = getString(record, 'type')
  return (
    (type === 'user' || type === 'assistant') && record.isSidechain !== true
  )
}

const getMessageId = (record: JsonRecord | undefined): string =>
  record &&
  getString(record, 'type') === 'assistant' &&
  isRecord(record.message)
    ? getString(record.message, 'id')
    : ''

// The uuids from a message back to the first message of its chain.
const getChain = (
  getRecord: (uuid: string) => JsonRecord | undefined,
  leaf: JsonRecord,
): Set<string> => {
  const chain = new Set<string>()
  let current: JsonRecord | undefined = leaf
  while (current) {
    const uuid = getString(current, 'uuid')
    if (!uuid || chain.has(uuid)) {
      break
    }
    chain.add(uuid)
    const parent: string =
      getString(current, 'parentUuid') ||
      getString(current, 'logicalParentUuid')
    current = parent ? getRecord(parent) : undefined
  }
  return chain
}

/**
The messages of the conversation that `claude --resume` continues. After a
rewind, the transcript also keeps the messages that were rewound, so follow
the parents of the latest message back to the first one. Compacting starts a
new chain, which links to the previous one with logicalParentUuid.

Each content block of an assistant message is saved as its own line. Parallel
tool calls branch off, because each tool result links to its own tool call,
so all lines of a message on the chain belong to the conversation.

Returns undefined when the transcript has no message uuids.
*/
export const getActiveUuids = (
  records: readonly JsonRecord[],
): ReadonlySet<string> | undefined => {
  const byUuid = new Map<string, JsonRecord>()
  let leaf: JsonRecord | undefined
  for (const record of records) {
    const uuid = getString(record, 'uuid')
    if (!uuid) {
      continue
    }

    byUuid.set(uuid, record)
    leaf = isMessage(record) ? record : leaf
  }
  if (!leaf) {
    return undefined
  }
  const active = getChain((uuid) => byUuid.get(uuid), leaf)
  const messageIds = new Set(
    Array.from(active, (uuid) => getMessageId(byUuid.get(uuid))).filter(
      Boolean,
    ),
  )
  for (const [uuid, record] of byUuid) {
    if (isMessage(record) && messageIds.has(getMessageId(record))) {
      active.add(uuid)
    }
  }
  return active
}
