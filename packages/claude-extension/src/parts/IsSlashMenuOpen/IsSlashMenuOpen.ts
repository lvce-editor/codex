import type { ClaudeViewState } from '../Render/Render.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'

/**
The slash menu yields to the other menus of the view, which are open at the
same time as the prompt only when they were opened by the user.
*/
export const isSlashMenuOpen = (state: Readonly<ClaudeViewState>): boolean =>
  getSlashMenuItems(state).length > 0 &&
  !state.addMenu.visible &&
  !state.permissionMenu.visible &&
  !state.messageMenu.entryId &&
  !state.historyVisible
