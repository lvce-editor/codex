import type { ChatHistorySection } from '../ChatHistory/ChatHistory.ts'

/**
The ids of the items shown in the session history, in the order of the
sections. The arrow keys move the highlight through this order.
*/
export const getHistoryItemIds = (sections: readonly ChatHistorySection[]): readonly string[] =>
  sections.flatMap((section) => section.items.map((item) => item.id))
