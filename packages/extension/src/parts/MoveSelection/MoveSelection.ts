import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getSelectedIndex } from '../GetSelectedIndex/GetSelectedIndex.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'

export const moveSelection = (
  state: Readonly<CodexViewState>,
  delta: number,
): number => {
  const count = getSlashMenuItems(state).length
  if (count === 0) {
    return 0
  }
  return (getSelectedIndex(state) + delta + count) % count
}
