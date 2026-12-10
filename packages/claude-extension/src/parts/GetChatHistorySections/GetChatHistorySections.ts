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
messages.
*/
export const getChatHistorySections = (
  history: readonly ClaudeChat[],
  current: Readonly<ClaudeChat>,
  nowMs: number,
): readonly ChatHistorySection[] => {
  const listed: readonly ListedChat[] = [
    ...(current.entries.length > 0 ? [{ chat: current, current: true }] : []),
    ...history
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
