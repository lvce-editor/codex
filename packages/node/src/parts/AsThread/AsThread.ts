import type { CodexThread } from '../AppServerTypes/AppServerTypes.ts'
import { asRecord } from '../AsRecord/AsRecord.ts'

export const asThread = (value: unknown): CodexThread => {
  const thread = asRecord(value)
  if (typeof thread.id !== 'string' || !thread.status) {
    throw new TypeError('Codex app-server returned an invalid thread')
  }
  return thread as unknown as CodexThread
}
