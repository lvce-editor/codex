import type { PermissionModeId } from '../PermissionModes/PermissionModes.ts'
import { getPermissionMenuSelectedIndex } from '../GetPermissionMenuSelectedIndex/GetPermissionMenuSelectedIndex.ts'
import { permissionModes } from '../PermissionModes/PermissionModes.ts'

export const getSelectedPermissionModeId = (selectedIndex: number): PermissionModeId =>
  permissionModes[getPermissionMenuSelectedIndex(selectedIndex)].id
