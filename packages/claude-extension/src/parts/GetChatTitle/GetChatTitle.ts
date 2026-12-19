import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import { untitledChatTitle, maximumTitleLength } from '../ChatHistory/ChatHistory.ts'

/**
The first line of the title that the Claude CLI gave the session, such as its
generated title or the name given with /rename, or else of the first prompt.
Empty when the chat has neither.
*/
export const getFullChatTitle = (entries: readonly ClaudeEntry[], title = ''): string => {
  const text = title.trim() || entries[0]?.prompt || ''
  const firstLine = text.trim().split('\n', 1)[0] || ''
  return firstLine.trim()
}

/**
The title of a chat in the session history, like the Claude Code VS Code
extension: the title that the Claude CLI gave the session, or the first line
of the first prompt.
*/
export const getChatTitle = (entries: readonly ClaudeEntry[], title = ''): string => {
  const fullTitle = getFullChatTitle(entries, title)
  if (!fullTitle) {
    return untitledChatTitle
  }
  return fullTitle.length > maximumTitleLength ? `${fullTitle.slice(0, maximumTitleLength - 1)}…` : fullTitle
}
