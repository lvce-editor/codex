import { messageActions } from '../MessageActions/MessageActions.ts'

export const getMessageMenuSelectedIndex = (selectedIndex: number): number =>
  Math.min(Math.max(0, selectedIndex), messageActions.length - 1)

export const moveMessageMenuSelection = (
  selectedIndex: number,
  delta: number,
): number => {
  const count = messageActions.length
  return (getMessageMenuSelectedIndex(selectedIndex) + delta + count) % count
}
