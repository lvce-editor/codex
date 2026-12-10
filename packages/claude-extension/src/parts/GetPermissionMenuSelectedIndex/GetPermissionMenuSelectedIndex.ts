import { permissionModes } from '../PermissionModes/PermissionModes.ts'

export const getPermissionMenuSelectedIndex = (selectedIndex: number): number =>
  Math.min(Math.max(0, selectedIndex), permissionModes.length - 1)
