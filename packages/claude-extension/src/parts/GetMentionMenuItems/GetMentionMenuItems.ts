import type { ClaudeViewState } from '../Render/Render.ts'
import { filterMentionFiles } from '../FilterMentionFiles/FilterMentionFiles.ts'
import { getMentionQuery } from '../GetMentionQuery/GetMentionQuery.ts'
import { isMentionMenuOpen } from '../IsMentionMenuOpen/IsMentionMenuOpen.ts'

/**
The workspace files that match the mention being typed. The list can be empty
while the picker is open, which shows that nothing matches.
*/
export const getMentionMenuItems = (state: Readonly<ClaudeViewState>): readonly string[] => {
  if (!isMentionMenuOpen(state) || state.mentionFiles === undefined) {
    return []
  }
  return filterMentionFiles(state.mentionFiles, getMentionQuery(state.prompt) ?? '')
}
