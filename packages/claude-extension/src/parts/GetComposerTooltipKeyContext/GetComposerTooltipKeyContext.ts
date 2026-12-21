import type { ClaudeViewState } from '../Render/Render.ts'
import { isComposerTooltipVisible } from '../IsComposerTooltipVisible/IsComposerTooltipVisible.ts'
import { isBusy } from '../Render/Render.ts'

// A composer button has the focus and its tooltip is shown. Escape hides it.
export const composerTooltipContextKey = 'claude.composerTooltip'

/**
Escape hides the tooltip only when it does not stop Claude: while Claude works
and claude.escapeStopsClaude is on, Escape stops Claude as before.
*/
export const getComposerTooltipKeyContext = (state: Readonly<ClaudeViewState>): Readonly<Record<string, boolean>> => ({
  [composerTooltipContextKey]: isComposerTooltipVisible(state) && !(isBusy(state) && state.settings.escapeStopsClaude),
})
