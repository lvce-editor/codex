import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import { getChatTitle, getFullChatTitle } from '../GetChatTitle/GetChatTitle.ts'

export const defaultHeaderTitle = 'Claude Code'

/**
The title in the view header: the title of the open chat, like the Claude Code
VS Code extension shows it below its tab, or "Claude Code" for a new chat.
*/
export const getHeaderTitle = (entries: readonly ClaudeEntry[], title: string): string =>
  getFullChatTitle(entries, title) ? getChatTitle(entries, title) : defaultHeaderTitle
