import { addMenuItems } from '../Attachments/Attachments.ts'
import { getAddMenuSelectedIndex } from '../GetAddMenuSelectedIndex/GetAddMenuSelectedIndex.ts'

export const moveAddMenuSelection = (
  selectedIndex: number,
  delta: number,
): number => {
  const count = addMenuItems.length
  return (getAddMenuSelectedIndex(selectedIndex) + delta + count) % count
}
