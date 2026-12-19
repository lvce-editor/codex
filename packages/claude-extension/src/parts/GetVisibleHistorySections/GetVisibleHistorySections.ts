import type { ClaudeChat, ChatHistorySection } from '../ChatHistory/ChatHistory.ts'
import { filterChatHistorySections } from '../FilterChatHistorySections/FilterChatHistorySections.ts'
import { getChatHistorySections } from '../GetChatHistorySections/GetChatHistorySections.ts'

/**
The sessions that the session history shows for the filter text: the sections
of getChatHistorySections, narrowed to the titles that match the filter.
*/
export const getVisibleHistorySections = (
  history: readonly ClaudeChat[],
  current: Readonly<ClaudeChat>,
  nowMs: number,
  savedSessions: readonly ClaudeChat[],
  filter: string,
): readonly ChatHistorySection[] => filterChatHistorySections(getChatHistorySections(history, current, nowMs, savedSessions), filter)
