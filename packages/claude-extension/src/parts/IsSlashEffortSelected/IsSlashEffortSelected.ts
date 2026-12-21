import type { ClaudeViewState } from '../Render/Render.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'
import { getSlashSelectedIndex } from '../GetSlashSelectedIndex/GetSlashSelectedIndex.ts'
import { isSlashMenuOpen } from '../IsSlashMenuOpen/IsSlashMenuOpen.ts'

/**
Whether the / menu is open with its Effort row highlighted, so that the left
and right arrow keys move the effort slider of the row.
*/
export const isSlashEffortSelected = (state: Readonly<ClaudeViewState>): boolean => {
  if (!isSlashMenuOpen(state)) {
    return false
  }
  const items = getSlashMenuItems(state)
  return items.length > 0 && items[getSlashSelectedIndex(state.slashMenu.selectedIndex, items.length)].id === 'effort'
}
