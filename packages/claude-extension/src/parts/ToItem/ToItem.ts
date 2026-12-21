import type { ListedChat, ChatHistoryItem } from '../ChatHistory/ChatHistory.ts'
import { currentChatId } from '../ChatHistory/ChatHistory.ts'
import { formatRelativeTime } from '../FormatRelativeTime/FormatRelativeTime.ts'
import { getChatTitle } from '../GetChatTitle/GetChatTitle.ts'
import { getRunningEntryId } from '../GetRunningEntryId/GetRunningEntryId.ts'

export const toItem = ({ chat, current }: Readonly<ListedChat>, nowMs: number): ChatHistoryItem => ({
  bookmarked: chat.bookmarked,
  current,
  id: current ? currentChatId : chat.id,
  running: getRunningEntryId(chat.entries) !== '',
  // The open chat is in use now, also before its first prompt has a time.
  time: formatRelativeTime(chat.updatedAt, nowMs) || (current ? 'now' : ''),
  title: getChatTitle(chat.entries, chat.title),
})
