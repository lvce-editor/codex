import type { PermissionModeId } from '../PermissionModes/PermissionModes.ts'
import { findPermissionMode } from '../FindPermissionMode/FindPermissionMode.ts'
import { defaultPermissionModeId } from '../PermissionModes/PermissionModes.ts'

/**
The mode that the button shows and the menu checks: the chosen mode, or the
default mode when no mode was chosen.
*/
export const getCurrentPermissionModeId = (
  selectedPermissionMode: string,
): PermissionModeId =>
  findPermissionMode(selectedPermissionMode)?.id || defaultPermissionModeId
