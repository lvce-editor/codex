import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import {
  untitledChatTitle,
  maximumTitleLength,
} from '../ChatHistory/ChatHistory.ts'

/**
The first line of the first prompt, or of the title of a saved session that
was not opened yet.
*/
export const getChatTitle = (
  entries: readonly ClaudeEntry[],
  savedTitle = '',
): string => {
  const text = entries[0]?.prompt || savedTitle
  const firstLine = text.trim().split('\n', 1)[0] || ''
  const title = firstLine.trim()
  if (!title) {
    return untitledChatTitle
  }
  return title.length > maximumTitleLength
    ? `${title.slice(0, maximumTitleLength - 1)}…`
    : title
}
