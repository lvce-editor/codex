import { chatIdPrefix } from '../ChatHistory/ChatHistory.ts'

export const getChatNumber = (id: string): number => {
  if (!id.startsWith(chatIdPrefix)) {
    return 0
  }
  const value = Number(id.slice(chatIdPrefix.length))
  return Number.isSafeInteger(value) && value > 0 ? value : 0
}
