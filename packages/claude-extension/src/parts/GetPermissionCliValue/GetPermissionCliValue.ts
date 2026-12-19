import { findPermissionMode } from '../FindPermissionMode/FindPermissionMode.ts'
import { getCurrentPermissionModeId } from '../GetCurrentPermissionModeId/GetCurrentPermissionModeId.ts'

/**
The `--permission-mode` value for a new prompt: the chosen mode, or the default
mode when no mode was chosen, so the CLI always runs in the mode that is shown.
*/
export const getPermissionCliValue = (selectedPermissionMode: string): string | undefined =>
  findPermissionMode(getCurrentPermissionModeId(selectedPermissionMode))?.cliValue
