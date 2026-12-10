import { chatIdPrefix } from '../ChatHistory/ChatHistory.ts'
import { getChatNumber } from '../GetChatNumber/GetChatNumber.ts'

/**
The next free id: `chat-1`, `chat-2` and so on.
*/
export const createChatId = (usedIds: readonly string[]): string =>
  `${chatIdPrefix}${Math.max(0, ...usedIds.map(getChatNumber)) + 1}`
