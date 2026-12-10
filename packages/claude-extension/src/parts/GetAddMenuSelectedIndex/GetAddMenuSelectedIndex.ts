import { addMenuItems } from '../Attachments/Attachments.ts'

export const getAddMenuSelectedIndex = (selectedIndex: number): number =>
  Math.min(Math.max(0, selectedIndex), addMenuItems.length - 1)
