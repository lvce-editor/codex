import type { PromptHistory } from '../PromptHistory/PromptHistory.ts'

/**
The tooltip of the prompt field while a prompt of the history is shown. The
field is empty otherwise. The tooltip also tells the position in the history.
*/
export const getPromptHistoryTitle = (history: Readonly<PromptHistory>): string =>
  history.index === -1 ? '' : `Recalled prompt ${history.index + 1} of ${history.entries.length}. Arrow Down returns to your draft.`
