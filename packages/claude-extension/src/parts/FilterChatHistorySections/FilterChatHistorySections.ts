import type { ChatHistorySection } from '../ChatHistory/ChatHistory.ts'

/**
The sections of the session history whose items have the filter text in their
titles. The match ignores case and the spaces around the text. Sections
without a match are dropped, and an empty filter keeps every section.
*/
export const filterChatHistorySections = (sections: readonly ChatHistorySection[], filter: string): readonly ChatHistorySection[] => {
  const query = filter.trim().toLowerCase()
  if (!query) {
    return sections
  }
  return sections
    .map((section): ChatHistorySection => ({ ...section, items: section.items.filter((item) => item.title.toLowerCase().includes(query)) }))
    .filter((section) => section.items.length > 0)
}
