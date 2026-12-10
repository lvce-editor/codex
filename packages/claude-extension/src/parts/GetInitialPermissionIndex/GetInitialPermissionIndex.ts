import { getCurrentPermissionModeId } from '../GetCurrentPermissionModeId/GetCurrentPermissionModeId.ts'
import { permissionModes } from '../PermissionModes/PermissionModes.ts'

/**
The index that the menu highlights when it opens: the current mode.
*/
export const getInitialPermissionIndex = (
  selectedPermissionMode: string,
): number =>
  Math.max(
    0,
    permissionModes.findIndex(
      (mode) => mode.id === getCurrentPermissionModeId(selectedPermissionMode),
    ),
  )
