import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import { getAnswerElementId } from '../GetAnswerElementId/GetAnswerElementId.ts'
import { getPromptElementId } from '../GetPromptElementId/GetPromptElementId.ts'
import { getVisibleBlocks } from '../HiddenTools/HiddenTools.ts'

/**
The selector of the last message of the chat for Focus Last Message: the
answer of the latest turn, or its prompt while the turn has no answer yet. An
empty chat has no message.
*/
export const getLastMessageSelector = (entries: readonly ClaudeEntry[]): string => {
  const index = entries.length - 1
  if (index < 0) {
    return ''
  }
  const hasAnswer = getVisibleBlocks(entries[index].blocks).length > 0
  return `#${hasAnswer ? getAnswerElementId(index) : getPromptElementId(index)}`
}
