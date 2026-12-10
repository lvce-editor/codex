import type { PermissionModeId } from '../PermissionModes/PermissionModes.ts'
import { getInitialPermissionIndex } from '../GetInitialPermissionIndex/GetInitialPermissionIndex.ts'
import { getSelectedPermissionModeId } from '../GetSelectedPermissionModeId/GetSelectedPermissionModeId.ts'
import { movePermissionSelection } from '../MovePermissionSelection/MovePermissionSelection.ts'

/**
The next mode after the current one, used by Shift+Tab.
*/
export const getNextPermissionModeId = (
  selectedPermissionMode: string,
): PermissionModeId => {
  const current = getInitialPermissionIndex(selectedPermissionMode)
  return getSelectedPermissionModeId(movePermissionSelection(current, 1))
}
