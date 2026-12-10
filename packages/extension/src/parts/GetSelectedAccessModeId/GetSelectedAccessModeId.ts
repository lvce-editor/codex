import type {
  AccessMenuSelection,
  AccessModeId,
} from '../AccessModes/AccessModes.ts'
import { accessModes } from '../AccessModes/AccessModes.ts'
import { getAccessMenuSelectedIndex } from '../GetAccessMenuSelectedIndex/GetAccessMenuSelectedIndex.ts'

export const getSelectedAccessModeId = (
  state: Readonly<AccessMenuSelection>,
): AccessModeId => accessModes[getAccessMenuSelectedIndex(state)]?.id || 'ask'
