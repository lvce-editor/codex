import type { ClaudeViewState } from '../Render/Render.ts'
import { isDialogOpen } from '../IsDialogOpen/IsDialogOpen.ts'

// A dialog is open over the chat: Tab and Shift+Tab keep the focus inside it.
export const dialogOpenContextKey = 'claude.dialogFocus'

/**
The keybinding context of the dialogs over the chat. Each dialog has its own
context key for Escape as well, see focusTargets.
*/
export const getDialogKeyContext = (state: Readonly<ClaudeViewState>): Readonly<Record<string, boolean>> => ({
  [dialogOpenContextKey]: isDialogOpen(state),
})
