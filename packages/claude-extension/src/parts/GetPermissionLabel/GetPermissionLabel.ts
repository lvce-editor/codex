import { findPermissionMode } from '../FindPermissionMode/FindPermissionMode.ts'
import { getCurrentPermissionModeId } from '../GetCurrentPermissionModeId/GetCurrentPermissionModeId.ts'

export const getPermissionLabel = (selectedPermissionMode: string): string =>
  findPermissionMode(getCurrentPermissionModeId(selectedPermissionMode))
    ?.label || ''
