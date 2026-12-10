import type { PermissionModeId } from '../PermissionModes/PermissionModes.ts'
import { getPermissionMenuSelectedIndex } from '../GetPermissionMenuSelectedIndex/GetPermissionMenuSelectedIndex.ts'
import {
  permissionModes,
  defaultPermissionModeId,
} from '../PermissionModes/PermissionModes.ts'

export const getSelectedPermissionModeId = (
  selectedIndex: number,
): PermissionModeId =>
  permissionModes[getPermissionMenuSelectedIndex(selectedIndex)]?.id ||
  defaultPermissionModeId
