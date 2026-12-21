import type { ClaudeViewState } from '../Render/Render.ts'
import { isDialogOpen } from '../IsDialogOpen/IsDialogOpen.ts'
import { isMenuOpen } from '../IsMenuOpen/IsMenuOpen.ts'
import { isBusy } from '../Render/Render.ts'

// The prompt has the focus and no menu is open.
export const composerFocusContextKey = 'claude.composerFocus'

// Enter sends the prompt, unless claude.useCtrlEnterToSend is on.
export const enterSendsContextKey = 'claude.enterSends'

// Escape stops Claude while it works, unless claude.escapeStopsClaude is off.
export const escapeStopsContextKey = 'claude.escapeStops'

// Ctrl+Shift+T reopens the chat closed last, when
// claude.enableReopenClosedSessionShortcut is on and no dialog is open.
export const reopenClosedSessionContextKey = 'claude.reopenClosedSessionShortcut'

// Shift+Tab cycles the permission mode only while the prompt has the focus.
export const permissionModeCycleContextKey = 'claude.permissionModeCycle'

/**
Shift+Tab cycles the permission mode while the prompt has the focus or the Mode
menu is open, which highlights the mode that Shift+Tab selects. The model, add
and message menus and the dialogs take the focus from the prompt, but the
prompt can still report it while they are open, so they are excluded
explicitly. In a dialog, Shift+Tab moves the focus instead.
*/
export const getPermissionModeCycleKeyContext = (state: Readonly<ClaudeViewState>): Readonly<Record<string, boolean>> => ({
  [permissionModeCycleContextKey]:
    (state.composerFocused || state.permissionMenu.visible) &&
    !state.addMenu.visible &&
    !state.modelMenu.visible &&
    !state.messageMenu.entryId &&
    !isDialogOpen(state),
})

/**
The keybinding context of the keys that the settings change: Enter and
Ctrl+Enter send the prompt, and Escape stops Claude. While a dialog is open
over the chat, Escape closes the dialog instead and the prompt keys do not
apply.
*/
export const getSettingsKeyContext = (state: Readonly<ClaudeViewState>): Readonly<Record<string, boolean>> => {
  const composerFocus = state.composerFocused && !isMenuOpen(state) && !isDialogOpen(state)
  return {
    [composerFocusContextKey]: composerFocus,
    [enterSendsContextKey]: composerFocus && !state.settings.useCtrlEnterToSend,
    // While Claude asks questions or for the approval of a plan, Escape
    // cancels them or keeps planning instead.
    [escapeStopsContextKey]:
      state.settings.escapeStopsClaude &&
      isBusy(state) &&
      !isMenuOpen(state) &&
      !isDialogOpen(state) &&
      !state.historyVisible &&
      !state.question &&
      !state.plan &&
      !state.permission,
    // A dialog over the chat keeps the keys to itself.
    [reopenClosedSessionContextKey]: state.settings.enableReopenClosedSessionShortcut && !isDialogOpen(state),
  }
}
