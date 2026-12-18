import { findPermissionMode } from '../FindPermissionMode/FindPermissionMode.ts'
import { getCurrentPermissionModeId } from '../GetCurrentPermissionModeId/GetCurrentPermissionModeId.ts'

/**
The tooltip of the Mode button: what the current mode does, and how to change
it, like the Mode button of the Claude Code VS Code extension.
*/
export const getPermissionButtonTitle = (selectedPermissionMode: string): string => {
  const mode = findPermissionMode(getCurrentPermissionModeId(selectedPermissionMode))
  return `${mode?.description ?? ''}. Click to change, or press Shift+Tab to switch.`
}
