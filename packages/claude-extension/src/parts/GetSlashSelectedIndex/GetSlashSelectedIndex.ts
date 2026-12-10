// The highlighted item, kept inside the items after the query changed.
export const getSlashSelectedIndex = (
  selectedIndex: number,
  count: number,
): number => Math.min(Math.max(0, selectedIndex), Math.max(0, count - 1))
