import type { ClaudeChat } from '../ChatHistory/ChatHistory.ts'
import { maximumChats } from '../ChatHistory/ChatHistory.ts'

/**
Adds a chat to the front of the history, replacing an older copy of it. Empty
chats are not kept.
*/
export const addChat = (
  history: readonly ClaudeChat[],
  chat: Readonly<ClaudeChat>,
): readonly ClaudeChat[] => {
  const others = history.filter((item) => item.id !== chat.id)
  if (chat.entries.length === 0) {
    return others
  }
  let withoutBookmark = 0
  return [chat, ...others].filter((item) => {
    if (item.bookmarked) {
      return true
    }
    withoutBookmark++
    return withoutBookmark <= maximumChats
  })
}
