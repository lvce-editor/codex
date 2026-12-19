import type { ChatHistoryItem, ClaudeChat } from '../ChatHistory/ChatHistory.ts'
import { getPreviousChats } from '../GetPreviousChats/GetPreviousChats.ts'
import { toItem } from '../ToItem/ToItem.ts'

/**
How many sessions the empty state lists, like the recent sessions below the
logo of the Claude Code VS Code extension.
*/
export const maximumRecentSessions = 5

/**
The newest sessions other than the open chat, newest first, so that the empty
state can resume them without opening the session history. Bookmarks are not
listed first here.
*/
export const getRecentSessions = (
  history: readonly ClaudeChat[],
  current: Readonly<ClaudeChat>,
  nowMs: number,
  savedSessions: readonly ClaudeChat[] = [],
  maximum: number = maximumRecentSessions,
): readonly ChatHistoryItem[] =>
  getPreviousChats(history, current, savedSessions)
    .slice(0, maximum)
    .map((chat) => toItem({ chat, current: false }, nowMs))
