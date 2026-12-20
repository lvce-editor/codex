/**
The prompts that the composer of a view sent, oldest first. `index` is the
entry that Arrow Up shows, or -1 while the composer shows its own text.
*/
export interface PromptHistory {
  readonly entries: readonly string[]
  readonly index: number
}

// The oldest prompts are dropped beyond this many, so the list stays small.
export const maxPromptHistoryLength = 100

export const emptyPromptHistory: PromptHistory = { entries: [], index: -1 }
