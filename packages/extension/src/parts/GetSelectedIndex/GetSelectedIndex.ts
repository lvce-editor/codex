import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'

export const getSelectedIndex = (state: Readonly<CodexViewState>): number => {
  const count = getSlashMenuItems(state).length
  if (count === 0) {
    return -1
  }
  return Math.min(Math.max(0, state.slashMenu.selectedIndex), count - 1)
}
