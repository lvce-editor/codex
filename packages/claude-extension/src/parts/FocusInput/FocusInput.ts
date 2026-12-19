import { executeCommand } from '@lvce-editor/api'
import { viewId } from '../ClaudeView/ClaudeView.ts'
import { getActiveInstance } from '../GetActiveInstance/GetActiveInstance.ts'

/**
Shows the Claude view and focuses its prompt, for example from the editor,
like Ctrl+Escape in the Claude Code VS Code extension.
*/
export const focusInput = async (): Promise<void> => {
  await executeCommand('SideBar.show', viewId, false)
  getActiveInstance()?.focusInput()
}
