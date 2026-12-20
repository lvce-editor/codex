import type { PromptHistory } from '../PromptHistory/PromptHistory.ts'

export interface RecalledPrompt {
  readonly history: PromptHistory
  readonly value: string
}

/**
Shows the previous prompt. Only an empty composer starts browsing, so a typed
draft is never replaced. Without any entries there is nothing to show.
*/
export const recallPromptHistoryUp = (history: PromptHistory, currentValue: string): RecalledPrompt | undefined => {
  const { entries } = history
  if (entries.length === 0) {
    return undefined
  }
  if (history.index === -1) {
    if (currentValue !== '') {
      return undefined
    }
    const index = entries.length - 1
    return { history: { entries, index }, value: entries[index] }
  }
  // The oldest entry stays shown when there is nothing older.
  const index = Math.max(0, history.index - 1)
  return { history: { ...history, index }, value: entries[index] }
}
