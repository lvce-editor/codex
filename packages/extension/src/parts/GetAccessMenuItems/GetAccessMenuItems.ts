import type {
  AccessSelection,
  AccessMenuItem,
} from '../AccessModes/AccessModes.ts'
import { accessModes } from '../AccessModes/AccessModes.ts'
import { getCurrentAccessMode } from '../GetCurrentAccessMode/GetCurrentAccessMode.ts'

export const getAccessMenuItems = (
  state: Readonly<AccessSelection>,
): readonly AccessMenuItem[] => {
  const current = getCurrentAccessMode(state)
  return accessModes.map((mode) => ({ ...mode, checked: mode.id === current }))
}
