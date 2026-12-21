import type { ClaudeViewState } from '../Render/Render.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'
import { isSlashNoMatch } from '../IsSlashNoMatch/IsSlashNoMatch.ts'

/**
The slash menu yields to the other menus of the view, which are open at the
same time as the prompt only when they were opened by the user. A typed
command without matches keeps the menu open with a "No matching commands" row.
*/
export const isSlashMenuOpen = (state: Readonly<ClaudeViewState>): boolean =>
  (getSlashMenuItems(state).length > 0 || isSlashNoMatch(state)) &&
  !state.addMenu.visible &&
  !state.permissionMenu.visible &&
  !state.messageMenu.entryId &&
  !state.historyVisible
