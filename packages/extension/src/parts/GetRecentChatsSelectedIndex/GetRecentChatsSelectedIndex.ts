import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getCount } from '../GetCount/GetCount.ts'

/**
The index of the highlighted chat, or -1 when no chat is highlighted. Like in
VS Code, no chat is highlighted until the arrow keys are used.
*/
export const getRecentChatsSelectedIndex = (
  state: Readonly<CodexViewState>,
): number => {
  const count = getCount(state)
  const { selectedIndex } = state.recentChats
  if (count === 0 || selectedIndex < 0) {
    return -1
  }
  return Math.min(selectedIndex, count - 1)
}
