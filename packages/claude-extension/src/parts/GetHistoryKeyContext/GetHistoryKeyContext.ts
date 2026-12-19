import type { ClaudeViewState } from '../Render/Render.ts'

// The session history is open.
export const historyOpenContextKey = 'claude.historyOpen'

// The arrow keys, Enter and Escape act on the session history while its search
// field has the focus. The prompt keeps them otherwise.
export const historyMenuFocusContextKey = 'claude.historyMenuFocus'

// The name of the search field of the session history.
export const historyFilterName = 'historyFilter'

export const historyFilterSelector = `[name="${historyFilterName}"]`

/**
The keybinding context of the session history.
*/
export const getHistoryKeyContext = (state: Readonly<ClaudeViewState>): Readonly<Record<string, boolean>> => ({
  [historyMenuFocusContextKey]: state.historyVisible && !state.composerFocused,
  [historyOpenContextKey]: state.historyVisible,
})
