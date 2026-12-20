import { executeCommand } from '@lvce-editor/api'
import { viewId } from '../ClaudeView/ClaudeView.ts'
import { getActiveInstance } from '../GetActiveInstance/GetActiveInstance.ts'

/**
Shows the Claude view and focuses the last message of its chat, like Focus
Last Message in the Claude Code VS Code extension.
*/
export const focusLastMessage = async (): Promise<void> => {
  await executeCommand('SideBar.show', viewId, false)
  getActiveInstance()?.focusLastMessage()
}
