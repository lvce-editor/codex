import type {
  ClaudeChat,
  ChatHistorySection,
  ListedChat,
  ChatHistoryItem,
} from '../ChatHistory/ChatHistory.ts'
import { byUpdatedAtDescending } from '../ByUpdatedAtDescending/ByUpdatedAtDescending.ts'
import { toItem } from '../ToItem/ToItem.ts'

/**
The sessions shown in the session history: bookmarked chats first, then the
other chats, each newest first. The open chat is included when it has
messages. Saved sessions of the Claude CLI are included unless a chat of the
view continues them already.
*/
export const getChatHistorySections = (
  history: readonly ClaudeChat[],
  current: Readonly<ClaudeChat>,
  nowMs: number,
  savedSessions: readonly ClaudeChat[] = [],
): readonly ChatHistorySection[] => {
  const knownSessionIds = new Set(
    [current, ...history].map((chat) => chat.sessionId).filter(Boolean),
  )
  const others = [
    ...history,
    ...savedSessions.filter(
      (session) => !knownSessionIds.has(session.sessionId),
    ),
  ]
  const listed: readonly ListedChat[] = [
    ...(current.entries.length > 0 ? [{ chat: current, current: true }] : []),
    ...others
      .toSorted(byUpdatedAtDescending)
      .map((chat) => ({ chat, current: false })),
  ]
  const toItems = (bookmarked: boolean): readonly ChatHistoryItem[] =>
    listed
      .filter((item) => item.chat.bookmarked === bookmarked)
      .map((item) => toItem(item, nowMs))
  const sections: readonly ChatHistorySection[] = [
    { items: toItems(true), title: 'Bookmarks' },
    { items: toItems(false), title: 'Recent' },
  ]
  return sections.filter(({ items }) => items.length > 0)
}
