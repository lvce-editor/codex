import type { ClaudeViewState } from '../Render/Render.ts'
import { isMenuOpen } from '../IsMenuOpen/IsMenuOpen.ts'

/**
Whether the tooltip of the focused composer button is shown: no menu is open
and Escape has not hidden it. The tooltip of a hovered button is shown by the
stylesheet, and the open menus hide both.
*/
export const isComposerTooltipVisible = (state: Readonly<ClaudeViewState>): boolean =>
  state.composerButtonFocus !== '' && !state.composerTooltipDismissed && !isMenuOpen(state)
