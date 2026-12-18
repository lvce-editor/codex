import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MessageActionId } from '../MessageActions/MessageActions.ts'
import { isMessageActionEnabled } from '../IsMessageActionEnabled/IsMessageActionEnabled.ts'
import { truncate } from '../Truncate/Truncate.ts'

export interface RewindItem {
  readonly action: MessageActionId
  readonly description: string
  readonly label: string
  // The id of the prompt to rewind to.
  readonly value: string
}

/**
The earlier points of the chat that Rewind can go back to, newest first: the
prompts that the chat can be forked before. The code is restored too when the
CLI recorded the prompt; older turns restore only the conversation.
*/
export const getRewindItems = (entries: readonly ClaudeEntry[], busy: boolean): readonly RewindItem[] =>
  entries
    .flatMap((entry, index): readonly RewindItem[] => {
      if (isMessageActionEnabled('forkAndRewind', entries, index, busy)) {
        return [{ action: 'forkAndRewind', description: 'Code and conversation', label: truncate(entry.prompt), value: entry.id }]
      }
      if (isMessageActionEnabled('fork', entries, index, busy)) {
        return [{ action: 'fork', description: 'Conversation', label: truncate(entry.prompt), value: entry.id }]
      }
      return []
    })
    .toReversed()
