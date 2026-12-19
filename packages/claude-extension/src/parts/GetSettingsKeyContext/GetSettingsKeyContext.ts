import type { ClaudeViewState } from '../Render/Render.ts'
import { isSlashMenuOpen } from '../IsSlashMenuOpen/IsSlashMenuOpen.ts'
import { isBusy } from '../Render/Render.ts'

// The prompt has the focus and no menu is open.
export const composerFocusContextKey = 'claude.composerFocus'

// Enter sends the prompt, unless claude.useCtrlEnterToSend is on.
export const enterSendsContextKey = 'claude.enterSends'

// Escape stops Claude while it works, unless claude.escapeStopsClaude is off.
export const escapeStopsContextKey = 'claude.escapeStops'

/**
Whether a menu that handles Enter and Escape itself is open.
*/
export const isMenuOpen = (state: Readonly<ClaudeViewState>): boolean =>
  state.addMenu.visible || state.modelMenu.visible || state.permissionMenu.visible || Boolean(state.messageMenu.entryId) || isSlashMenuOpen(state)

/**
The keybinding context of the keys that the settings change: Enter and
Ctrl+Enter send the prompt, and Escape stops Claude.
*/
export const getSettingsKeyContext = (state: Readonly<ClaudeViewState>): Readonly<Record<string, boolean>> => {
  const composerFocus = state.composerFocused && !isMenuOpen(state)
  return {
    [composerFocusContextKey]: composerFocus,
    [enterSendsContextKey]: composerFocus && !state.settings.useCtrlEnterToSend,
    // While Claude asks questions or for the approval of a plan, Escape
    // cancels them or keeps planning instead.
    [escapeStopsContextKey]:
      state.settings.escapeStopsClaude &&
      isBusy(state) &&
      !isMenuOpen(state) &&
      !state.historyVisible &&
      !state.question &&
      !state.plan &&
      !state.permission,
  }
}
