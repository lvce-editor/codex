import type { ClaudeViewState } from '../Render/Render.ts'
import { isMenuOpen } from '../GetSettingsKeyContext/GetSettingsKeyContext.ts'

// The permission card is shown.
export const permissionOpenContextKey = 'claude.permissionOpen'

// The arrow keys move the highlight of the permission card, and 1, 2 and 3
// choose its options, except while "Tell Claude what to do instead" has the
// focus.
export const permissionFocusContextKey = 'claude.permissionFocus'

// Enter chooses the highlighted option, or sends the feedback from its field.
export const permissionSubmitContextKey = 'claude.permissionSubmit'

// Escape denies the tool call.
export const permissionCancelContextKey = 'claude.permissionCancel'

/**
The keybinding context of the permission card. Its keys do not apply while the
prompt has the focus, so typing there works as usual.
*/
export const getPermissionKeyContext = (state: Readonly<ClaudeViewState>): Readonly<Record<string, boolean>> => {
  const { permission } = state
  const open = Boolean(permission)
  const cardFocus = open && !state.composerFocused && !isMenuOpen(state)
  return {
    [permissionCancelContextKey]: open && !isMenuOpen(state) && !state.historyVisible,
    [permissionFocusContextKey]: cardFocus && !permission?.feedbackFocused,
    [permissionOpenContextKey]: open,
    [permissionSubmitContextKey]: cardFocus,
  }
}
