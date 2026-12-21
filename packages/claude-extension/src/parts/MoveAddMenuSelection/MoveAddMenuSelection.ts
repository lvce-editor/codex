import { addMenuItems } from '../Attachments/Attachments.ts'
import { getAddMenuSelectedIndex } from '../GetAddMenuSelectedIndex/GetAddMenuSelectedIndex.ts'

/**
Moves the highlight of the add menu. While no item is highlighted, ArrowDown
highlights the first item and ArrowUp the last one.
*/
export const moveAddMenuSelection = (selectedIndex: number, delta: number): number => {
  const count = addMenuItems.length
  const current = getAddMenuSelectedIndex(selectedIndex)
  if (current === -1) {
    if (delta === 0) {
      return -1
    }
    return delta > 0 ? 0 : count - 1
  }
  return (current + delta + count) % count
}
