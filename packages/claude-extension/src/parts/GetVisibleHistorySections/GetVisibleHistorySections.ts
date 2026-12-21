import type { ClaudeChat, ChatHistorySection } from '../ChatHistory/ChatHistory.ts'
import { filterChatHistorySections } from '../FilterChatHistorySections/FilterChatHistorySections.ts'
import { getChatHistorySections } from '../GetChatHistorySections/GetChatHistorySections.ts'

/**
The sessions that the session history shows for the filter text: the sections
of getChatHistorySections, narrowed to the titles that match the filter.

The Archived section stays folded unless the user expanded it. A filter always
shows its matches, so a search also finds archived sessions.
*/
export const getVisibleHistorySections = (
  history: readonly ClaudeChat[],
  current: Readonly<ClaudeChat>,
  nowMs: number,
  savedSessions: readonly ClaudeChat[],
  filter: string,
  archiveInactiveSessions: boolean,
  archivedExpanded: boolean,
): readonly ChatHistorySection[] => {
  const sections = getChatHistorySections(history, current, nowMs, savedSessions, archiveInactiveSessions).map(
    (section): ChatHistorySection => (section.collapsible ? { ...section, collapsed: !archivedExpanded && !filter.trim() } : section),
  )
  return filterChatHistorySections(sections, filter)
}
