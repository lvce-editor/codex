import type { PromptHistory } from '../PromptHistory/PromptHistory.ts'
import type { RecalledPrompt } from '../RecallPromptHistoryUp/RecallPromptHistoryUp.ts'

/**
Shows the next newer prompt. The newest entry stays shown, so Arrow Down past
it changes nothing. Nothing happens unless browsing.
*/
export const recallPromptHistoryDown = (history: PromptHistory): RecalledPrompt | undefined => {
  if (history.index === -1 || history.index >= history.entries.length - 1) {
    return undefined
  }
  const index = history.index + 1
  return { history: { ...history, index }, value: history.entries[index] }
}
