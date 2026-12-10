import type { AccessMenuSelection } from '../AccessModes/AccessModes.ts'
import { accessModes } from '../AccessModes/AccessModes.ts'

export const getAccessMenuSelectedIndex = (
  state: Readonly<AccessMenuSelection>,
): number => {
  const { selectedIndex } = state.accessMenu
  return Math.min(Math.max(0, selectedIndex), accessModes.length - 1)
}
