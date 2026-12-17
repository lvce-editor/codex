import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MessageActionId } from '../MessageActions/MessageActions.ts'
import { canRewindEntry } from '../CanRewindEntry/CanRewindEntry.ts'
import { getForkSource } from '../GetForkSource/GetForkSource.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'

/**
Whether a message action can run for the prompt at the index. Nothing can run
while Claude is working, because that could change the files or the session.
*/
export const isMessageActionEnabled = (action: MessageActionId, entries: readonly ClaudeEntry[], index: number, busy: boolean): boolean => {
  const entry = getItemAt(entries, index)
  if (busy || !entry) {
    return false
  }
  const canFork = getForkSource(entries, index) !== undefined
  switch (action) {
    case 'fork':
      return canFork
    case 'forkAndRewind':
      return canFork && canRewindEntry(entry)
    case 'rewind':
      return canRewindEntry(entry)
  }
}
