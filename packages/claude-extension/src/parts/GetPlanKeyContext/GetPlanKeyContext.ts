import type { ClaudeViewState } from '../Render/Render.ts'
import { isMenuOpen } from '../IsMenuOpen/IsMenuOpen.ts'

// The "Accept this plan?" card is shown.
export const planOpenContextKey = 'claude.planOpen'

// The arrow keys move the highlight of the plan card.
export const planFocusContextKey = 'claude.planFocus'

// Enter chooses the highlighted choice, or sends the feedback from its field.
export const planSubmitContextKey = 'claude.planSubmit'

// Escape keeps planning, or drops the comment while its field has the focus.
export const planCancelContextKey = 'claude.planCancel'

/**
The keybinding context of the plan card. Its keys do not apply while the
prompt has the focus, so typing there works as usual.
*/
export const getPlanKeyContext = (state: Readonly<ClaudeViewState>): Readonly<Record<string, boolean>> => {
  const { plan } = state
  const open = Boolean(plan)
  const cardFocus = open && !state.composerFocused && !isMenuOpen(state)
  return {
    [planCancelContextKey]: open && !isMenuOpen(state) && !state.historyVisible,
    [planFocusContextKey]: cardFocus && !plan?.feedbackFocused && !plan?.commentFocused,
    [planOpenContextKey]: open,
    [planSubmitContextKey]: cardFocus,
  }
}
