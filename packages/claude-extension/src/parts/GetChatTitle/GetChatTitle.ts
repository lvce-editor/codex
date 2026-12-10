import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import {
  untitledChatTitle,
  maximumTitleLength,
} from '../ChatHistory/ChatHistory.ts'

export const getChatTitle = (entries: readonly ClaudeEntry[]): string => {
  const firstLine = (entries[0]?.prompt || '').trim().split('\n', 1)[0] || ''
  const title = firstLine.trim()
  if (!title) {
    return untitledChatTitle
  }
  return title.length > maximumTitleLength
    ? `${title.slice(0, maximumTitleLength - 1)}…`
    : title
}
