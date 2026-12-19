import type { PermissionMenuState, PermissionSelection } from '../PermissionModes/PermissionModes.ts'
import { getInitialPermissionIndex } from '../GetInitialPermissionIndex/GetInitialPermissionIndex.ts'
import { getNextPermissionModeId } from '../GetNextPermissionModeId/GetNextPermissionModeId.ts'

export interface CyclePermissionState extends PermissionSelection {
  readonly permissionMenu: PermissionMenuState
}

/**
Switches to the next mode for Shift+Tab. An open Mode menu stays open and
highlights the new mode, so the mode changes only once and a later Enter
keeps it.
*/
export const cyclePermissionMode = (state: Readonly<CyclePermissionState>): CyclePermissionState => {
  const selectedPermissionMode = getNextPermissionModeId(state.selectedPermissionMode)
  if (!state.permissionMenu.visible) {
    return { permissionMenu: state.permissionMenu, selectedPermissionMode }
  }
  return {
    permissionMenu: { ...state.permissionMenu, selectedIndex: getInitialPermissionIndex(selectedPermissionMode) },
    selectedPermissionMode,
  }
}
