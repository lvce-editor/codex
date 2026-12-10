import type { PermissionMenuItem } from '../PermissionModes/PermissionModes.ts'
import { getCurrentPermissionModeId } from '../GetCurrentPermissionModeId/GetCurrentPermissionModeId.ts'
import { permissionModes } from '../PermissionModes/PermissionModes.ts'

export const getPermissionMenuItems = (
  selectedPermissionMode: string,
): readonly PermissionMenuItem[] => {
  const current = getCurrentPermissionModeId(selectedPermissionMode)
  return permissionModes.map((mode) => ({
    ...mode,
    checked: mode.id === current,
  }))
}
