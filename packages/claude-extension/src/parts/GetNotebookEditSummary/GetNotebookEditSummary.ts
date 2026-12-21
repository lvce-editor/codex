import type { NotebookEdit } from '../GetNotebookEdit/GetNotebookEdit.ts'
import { getToolPathSummary } from '../GetToolPathSummary/GetToolPathSummary.ts'
import { truncate } from '../Truncate/Truncate.ts'

/**
The summary of a NotebookEdit card, like the Claude Code VS Code extension
shows it: the notebook and the edited cell, such as demo.ipynb:cell-1. An
inserted cell has no id yet, so only the notebook is shown.
*/
export const getNotebookEditSummary = (edit: Readonly<NotebookEdit>, cwd: string): string => {
  const path = truncate(getToolPathSummary(edit.notebookPath, cwd))
  if (edit.mode === 'insert' || !edit.cellId) {
    return path
  }
  return `${path}:${truncate(edit.cellId)}`
}
