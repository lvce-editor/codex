import { messageActions, noMessageActionSelected } from '../MessageActions/MessageActions.ts'

/**
The highlighted action index, or -1 when no action is highlighted.
*/
export const getMessageMenuSelectedIndex = (selectedIndex: number): number =>
  Number.isSafeInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex < messageActions.length ? selectedIndex : noMessageActionSelected

/**
Moves the highlight in a loop. With no highlighted action, Down chooses the
first action and Up chooses the last one.
*/
export const moveMessageMenuSelection = (selectedIndex: number, delta: number): number => {
  const count = messageActions.length
  const current = getMessageMenuSelectedIndex(selectedIndex)
  if (current === noMessageActionSelected) {
    return delta < 0 ? count - 1 : 0
  }
  return (current + delta + count) % count
}
