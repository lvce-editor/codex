import type { ClaudeViewState } from '../Render/Render.ts'
import { isSlashMenuOpen } from '../IsSlashMenuOpen/IsSlashMenuOpen.ts'

/**
Whether a menu of the composer or of the transcript is open: the Mode, Model
and add menus, the message actions menu or the / menu. Each of them is closed
by Escape and by a click outside of it.
*/
export const isMenuOpen = (state: Readonly<ClaudeViewState>): boolean =>
  state.addMenu.visible ||
  state.modelMenu.visible ||
  state.outputStyleMenu.visible ||
  state.permissionMenu.visible ||
  Boolean(state.messageMenu.entryId) ||
  isSlashMenuOpen(state)
