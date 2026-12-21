import type { ClaudeViewState } from '../Render/Render.ts'
import { isComposerTooltipVisible } from '../IsComposerTooltipVisible/IsComposerTooltipVisible.ts'

// Whether the tooltip of the composer button with this name is shown. Only the
// focused button shows one.
export const isComposerTooltipShown = (state: Readonly<ClaudeViewState>, buttonName: string): boolean =>
  state.composerButtonFocus === buttonName && isComposerTooltipVisible(state)
