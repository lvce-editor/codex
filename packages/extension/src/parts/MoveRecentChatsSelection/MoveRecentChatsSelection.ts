import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getCount } from '../GetCount/GetCount.ts'
import { getRecentChatsSelectedIndex } from '../GetRecentChatsSelectedIndex/GetRecentChatsSelectedIndex.ts'

export const moveRecentChatsSelection = (
  state: Readonly<CodexViewState>,
  delta: number,
): number => {
  const count = getCount(state)
  if (count === 0) {
    return -1
  }
  const current = getRecentChatsSelectedIndex(state)
  if (current === -1) {
    return delta > 0 ? 0 : count - 1
  }
  return (current + delta + count) % count
}
