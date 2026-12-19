/**
The prompts that the composer of a view sent, oldest first. `index` is the
entry that Arrow Up shows, or -1 while the composer shows its own text. `draft`
is that text, which Arrow Down brings back after the newest entry.
*/
export interface PromptHistory {
  readonly draft: string
  readonly entries: readonly string[]
  readonly index: number
}

// The oldest prompts are dropped beyond this many, so the list stays small.
export const maxPromptHistoryLength = 100

export const emptyPromptHistory: PromptHistory = { draft: '', entries: [], index: -1 }
