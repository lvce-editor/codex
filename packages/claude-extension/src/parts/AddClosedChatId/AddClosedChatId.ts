import { maximumChats } from '../ChatHistory/ChatHistory.ts'

/**
Remembers that a chat was closed, newest last, for Reopen Closed Session. A
chat that was closed before moves to the end. Like the session history, only
the latest maximumChats closed chats are kept.
*/
export const addClosedChatId = (closedChatIds: readonly string[], id: string): readonly string[] => {
  if (!id) {
    return closedChatIds
  }
  return [...closedChatIds.filter((item) => item !== id), id].slice(-maximumChats)
}
