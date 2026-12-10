import { getSlashSelectedIndex } from '../GetSlashSelectedIndex/GetSlashSelectedIndex.ts'

// Arrow keys wrap around the items of the menu.
export const moveSlashSelection = (
  selectedIndex: number,
  delta: number,
  count: number,
): number => {
  if (count === 0) {
    return 0
  }
  return (getSlashSelectedIndex(selectedIndex, count) + delta + count) % count
}
