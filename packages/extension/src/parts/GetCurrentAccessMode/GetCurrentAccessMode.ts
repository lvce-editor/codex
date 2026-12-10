import type {
  AccessSelection,
  AccessModeId,
} from '../AccessModes/AccessModes.ts'
import { findAccessMode } from '../FindAccessMode/FindAccessMode.ts'
import { getConfiguredAccessMode } from '../GetConfiguredAccessMode/GetConfiguredAccessMode.ts'

export const getCurrentAccessMode = (
  state: Readonly<AccessSelection>,
): AccessModeId | '' =>
  findAccessMode(state.selectedAccess)?.id ||
  getConfiguredAccessMode(state.settings)
