import type { PromptHistory } from '../PromptHistory/PromptHistory.ts'
import type { ClaudeViewState } from '../Render/Render.ts'
import { isMenuOpen } from '../IsMenuOpen/IsMenuOpen.ts'

// Arrow Up shows an older prompt: the composer is empty, or a prompt is already
// being browsed. A typed draft keeps Arrow Up for the caret.
export const promptHistoryUpContextKey = 'claude.promptHistoryUp'

// Arrow Down shows a newer prompt while a prompt is browsed.
export const promptHistoryDownContextKey = 'claude.promptHistoryDown'

/**
The keybinding context of Arrow Up and Arrow Down in the composer. Arrow Up
starts browsing only from an empty composer, so a typed draft keeps the keys
for the caret; browsing keeps both keys while a recalled prompt is shown.
*/
export const getPromptHistoryKeyContext = (state: Readonly<ClaudeViewState>, history: Readonly<PromptHistory>): Readonly<Record<string, boolean>> => {
  const composerFocus = state.composerFocused && !isMenuOpen(state) && !state.historyVisible && !state.question && !state.plan
  const browsing = history.index !== -1
  return {
    [promptHistoryDownContextKey]: composerFocus && browsing,
    [promptHistoryUpContextKey]: composerFocus && history.entries.length > 0 && (browsing || state.prompt === ''),
  }
}
