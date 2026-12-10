import type { ClaudeChat } from '../ChatHistory/ChatHistory.ts'

export const removeChat = (
  history: readonly ClaudeChat[],
  id: string,
): readonly ClaudeChat[] => history.filter((item) => item.id !== id)
