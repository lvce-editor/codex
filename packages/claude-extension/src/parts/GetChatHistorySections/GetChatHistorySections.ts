import type { ClaudeChat, ChatHistorySection, ListedChat, ChatHistoryItem } from '../ChatHistory/ChatHistory.ts'
import { archiveAfterMs } from '../ChatHistory/ChatHistory.ts'
import { getPreviousChats } from '../GetPreviousChats/GetPreviousChats.ts'
import { toItem } from '../ToItem/ToItem.ts'

/**
The sessions shown in the session history: bookmarked chats first, then the
other chats, each newest first. The open chat is always included, also before
its first prompt, where it shows as Untitled. Saved sessions of the Claude CLI
are included unless a chat of the view continues them already.

When archiveInactiveSessions is on, chats without a bookmark that were last used
more than archiveAfterMs ago move to a collapsed Archived section after
Recent. The open chat and bookmarked chats are never archived.
*/
export const getChatHistorySections = (
  history: readonly ClaudeChat[],
  current: Readonly<ClaudeChat>,
  nowMs: number,
  savedSessions: readonly ClaudeChat[] = [],
  archiveInactiveSessions = true,
): readonly ChatHistorySection[] => {
  const listed: readonly ListedChat[] = [
    { chat: current, current: true },
    ...getPreviousChats(history, current, savedSessions).map((chat) => ({ chat, current: false })),
  ]
  const isArchived = ({ chat, current }: Readonly<ListedChat>): boolean =>
    archiveInactiveSessions && !current && !chat.bookmarked && nowMs - chat.updatedAt > archiveAfterMs
  const toItems = (predicate: (item: Readonly<ListedChat>) => boolean): readonly ChatHistoryItem[] =>
    listed.filter(predicate).map((item) => toItem(item, nowMs))
  const sections: readonly ChatHistorySection[] = [
    { items: toItems((item) => item.chat.bookmarked), title: 'Bookmarks' },
    { items: toItems((item) => !item.chat.bookmarked && !isArchived(item)), title: 'Recent' },
    { collapsed: true, collapsible: true, items: toItems(isArchived), title: 'Archived sessions' },
  ]
  return sections.filter(({ items }) => items.length > 0)
}
