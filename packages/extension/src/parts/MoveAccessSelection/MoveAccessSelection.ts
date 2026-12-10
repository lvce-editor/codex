import type { AccessMenuSelection } from '../AccessModes/AccessModes.ts'
import { accessModes } from '../AccessModes/AccessModes.ts'
import { getAccessMenuSelectedIndex } from '../GetAccessMenuSelectedIndex/GetAccessMenuSelectedIndex.ts'

export const moveAccessSelection = (
  state: Readonly<AccessMenuSelection>,
  delta: number,
): number => {
  const count = accessModes.length
  return (getAccessMenuSelectedIndex(state) + delta + count) % count
}
