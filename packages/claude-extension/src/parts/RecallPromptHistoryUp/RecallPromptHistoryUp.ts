import type { PromptHistory } from '../PromptHistory/PromptHistory.ts'

export interface RecalledPrompt {
  readonly history: PromptHistory
  readonly value: string
}

/**
Shows the previous prompt. The first press keeps the text of the composer as
the draft. Without any entries there is nothing to show.
*/
export const recallPromptHistoryUp = (history: PromptHistory, currentValue: string): RecalledPrompt | undefined => {
  const { entries } = history
  if (entries.length === 0) {
    return undefined
  }
  if (history.index === -1) {
    const index = entries.length - 1
    return { history: { draft: currentValue, entries, index }, value: entries[index] }
  }
  // The oldest entry stays shown when there is nothing older.
  const index = Math.max(0, history.index - 1)
  return { history: { ...history, index }, value: entries[index] }
}
