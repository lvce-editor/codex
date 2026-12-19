import { maxPromptHistoryLength, type PromptHistory } from '../PromptHistory/PromptHistory.ts'

/**
Records a submitted prompt. A blank prompt and a prompt equal to the newest
entry are not recorded. The composer is cleared on submit, so browsing ends.
*/
export const addPromptHistoryEntry = (history: PromptHistory, prompt: string): PromptHistory => {
  const entries = prompt.trim() && prompt !== history.entries.at(-1) ? [...history.entries, prompt].slice(-maxPromptHistoryLength) : history.entries
  return { draft: '', entries, index: -1 }
}
