import { getPermissionMenuSelectedIndex } from '../GetPermissionMenuSelectedIndex/GetPermissionMenuSelectedIndex.ts'
import { permissionModes } from '../PermissionModes/PermissionModes.ts'

/**
Moves the highlight by `delta` items, wrapping around at both ends.
*/
export const movePermissionSelection = (
  selectedIndex: number,
  delta: number,
): number => {
  const count = permissionModes.length
  return (getPermissionMenuSelectedIndex(selectedIndex) + delta + count) % count
}
