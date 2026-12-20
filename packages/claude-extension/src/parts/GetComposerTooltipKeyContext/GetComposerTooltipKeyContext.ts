import type { ClaudeViewState } from '../Render/Render.ts'
import { isComposerTooltipVisible } from '../IsComposerTooltipVisible/IsComposerTooltipVisible.ts'

// A composer button has the focus and its tooltip is shown. Escape hides it.
export const composerTooltipContextKey = 'claude.composerTooltip'

export const getComposerTooltipKeyContext = (state: Readonly<ClaudeViewState>): Readonly<Record<string, boolean>> => ({
  [composerTooltipContextKey]: isComposerTooltipVisible(state),
})
