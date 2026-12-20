import type { ClaudeViewState } from '../Render/Render.ts'
import { isMenuOpen } from '../IsMenuOpen/IsMenuOpen.ts'

/**
Whether the tooltip of a composer button is shown: a button of the composer
has the keyboard focus, no menu is open, and Escape has not hidden the
tooltip. The tooltip of a hovered button is shown by the stylesheet.
*/
export const isComposerTooltipVisible = (state: Readonly<ClaudeViewState>): boolean =>
  state.composerButtonFocused && !state.composerTooltipDismissed && !isMenuOpen(state)
