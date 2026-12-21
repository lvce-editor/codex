import type { ChatHistoryItem, ChatHistorySection } from '../ChatHistory/ChatHistory.ts'
import { getTitleMatchRanges } from '../GetTitleMatchRanges/GetTitleMatchRanges.ts'

const withMatches = (item: Readonly<ChatHistoryItem>, filter: string): ChatHistoryItem => ({
  ...item,
  matches: getTitleMatchRanges(item.title, filter),
})

const hasMatches = (item: Readonly<ChatHistoryItem>): boolean => (item.matches?.length ?? 0) > 0

/**
The sections of the session history whose items have the filter text in their
titles. The match ignores case and the spaces around the text. Each shown item
gets the parts of its title that match, so they can be emphasized. Sections
without a match are dropped, and an empty filter keeps every section.
*/
export const filterChatHistorySections = (sections: readonly ChatHistorySection[], filter: string): readonly ChatHistorySection[] => {
  if (!filter.trim()) {
    return sections
  }
  return sections
    .map(
      (section): ChatHistorySection => ({
        ...section,
        items: section.items.map((item) => withMatches(item, filter)).filter(hasMatches),
      }),
    )
    .filter((section) => section.items.length > 0)
}
