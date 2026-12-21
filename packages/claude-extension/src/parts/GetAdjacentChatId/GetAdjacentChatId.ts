import type { ClaudeChat } from '../ChatHistory/ChatHistory.ts'
import { byUpdatedAtDescending } from '../ByUpdatedAtDescending/ByUpdatedAtDescending.ts'

// Bookmarked chats first, then the others, each newest first, like the
// sections of the session history.
const byBookmarkedThenUpdatedAt = (a: Readonly<ClaudeChat>, b: Readonly<ClaudeChat>): number =>
  Number(b.bookmarked) - Number(a.bookmarked) || byUpdatedAtDescending(a, b)

/**
The id of the chat that Next Session (delta 1) or Previous Session (delta -1)
opens, or an empty string when there is no other chat. The chats of the view
are in the order of the session history, bookmarked chats first and then the
others, each newest first. The open chat keeps its place in that order, so
repeating the command goes through all chats, and after the last chat the
first one follows. From a new chat without messages, Next Session opens the
first chat and Previous Session the last one.
*/
export const getAdjacentChatId = (history: readonly ClaudeChat[], current: Readonly<ClaudeChat>, delta: number): string => {
  const hasCurrent = current.entries.length > 0
  const others = history.filter((chat) => !current.id || chat.id !== current.id)
  const chats = (hasCurrent ? [...others, current] : others).toSorted(byBookmarkedThenUpdatedAt)
  const { length } = chats
  if (!hasCurrent) {
    if (length === 0) {
      return ''
    }
    return delta > 0 ? chats[0].id : chats[length - 1].id
  }
  if (length < 2) {
    return ''
  }
  const index = chats.indexOf(current)
  const target = chats[(((index + delta) % length) + length) % length]
  return target === current ? '' : target.id
}
