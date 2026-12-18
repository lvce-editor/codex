import type { ClaudeViewState } from '../Render/Render.ts'
import { isMenuOpen } from '../GetSettingsKeyContext/GetSettingsKeyContext.ts'

// Questions of the AskUserQuestion tool are shown.
export const questionOpenContextKey = 'claude.questionOpen'

// The arrow keys and Space choose options of the question card.
export const questionFocusContextKey = 'claude.questionFocus'

// Enter sends the answers, also from the text field of an Other option.
export const questionSubmitContextKey = 'claude.questionSubmit'

// Escape cancels the questions.
export const questionCancelContextKey = 'claude.questionCancel'

/**
The keybinding context of the question card. The keys of the card do not
apply while the prompt has the focus, so typing there works as usual.
*/
export const getQuestionKeyContext = (state: Readonly<ClaudeViewState>): Readonly<Record<string, boolean>> => {
  const { question } = state
  const open = Boolean(question)
  const cardFocus = open && !state.composerFocused && !isMenuOpen(state)
  return {
    [questionCancelContextKey]: open && !isMenuOpen(state) && !state.historyVisible,
    [questionFocusContextKey]: cardFocus && !question?.otherFocused,
    [questionOpenContextKey]: open,
    [questionSubmitContextKey]: cardFocus,
  }
}
