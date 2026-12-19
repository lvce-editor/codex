import type { PromptHistory } from '../PromptHistory/PromptHistory.ts'
import type { RecalledPrompt } from '../RecallPromptHistoryUp/RecallPromptHistoryUp.ts'

/**
Shows the next newer prompt. After the newest entry it brings back the draft
that Arrow Up saved, and browsing ends. Nothing happens unless browsing.
*/
export const recallPromptHistoryDown = (history: PromptHistory): RecalledPrompt | undefined => {
  if (history.index === -1) {
    return undefined
  }
  if (history.index < history.entries.length - 1) {
    const index = history.index + 1
    return { history: { ...history, index }, value: history.entries[index] }
  }
  return { history: { draft: '', entries: history.entries, index: -1 }, value: history.draft }
}
