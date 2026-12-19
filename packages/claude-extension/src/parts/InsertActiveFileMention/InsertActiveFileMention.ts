import { executeCommand } from '@lvce-editor/api'
import { viewId } from '../ClaudeView/ClaudeView.ts'
import { getActiveFileMention } from '../GetActiveFileMention/GetActiveFileMention.ts'
import { getActiveInstance } from '../GetActiveInstance/GetActiveInstance.ts'

/**
Adds an @ mention of the file of the active editor, with the lines of its
selection, to the prompt of the Claude view and focuses the prompt, like Alt+K
in the Claude Code VS Code extension. Does nothing when no workspace file is
open in an editor.
*/
export const insertActiveFileMention = async (): Promise<void> => {
  const mention = await getActiveFileMention()
  if (!mention) {
    return
  }
  await executeCommand('SideBar.show', viewId, false)
  getActiveInstance()?.insertFileMention(mention)
}
