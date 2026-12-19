import type { PromptHistory } from '../PromptHistory/PromptHistory.ts'
import type { ClaudeViewState } from '../Render/Render.ts'
import { isMenuOpen } from '../GetSettingsKeyContext/GetSettingsKeyContext.ts'

// Arrow Up shows an older prompt: the composer is empty or single-line, or a
// prompt is already being browsed.
export const promptHistoryUpContextKey = 'claude.promptHistoryUp'

// Arrow Down shows a newer prompt, or the draft, while a prompt is browsed.
export const promptHistoryDownContextKey = 'claude.promptHistoryDown'

/**
The keybinding context of Arrow Up and Arrow Down in the composer. In
multi-line text Arrow Up is left to the caret, because the view does not know
the line of the caret; browsing keeps the keys while a recalled prompt is shown.
*/
export const getPromptHistoryKeyContext = (state: Readonly<ClaudeViewState>, history: Readonly<PromptHistory>): Readonly<Record<string, boolean>> => {
  const composerFocus = state.composerFocused && !isMenuOpen(state) && !state.historyVisible && !state.question && !state.plan
  const browsing = history.index !== -1
  return {
    [promptHistoryDownContextKey]: composerFocus && browsing,
    [promptHistoryUpContextKey]: composerFocus && history.entries.length > 0 && (browsing || !state.prompt.includes('\n')),
  }
}
