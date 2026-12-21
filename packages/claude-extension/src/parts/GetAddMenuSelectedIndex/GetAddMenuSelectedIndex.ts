import { addMenuItems } from '../Attachments/Attachments.ts'

/**
The highlighted item of the add menu, or -1 while no item is highlighted.
*/
export const getAddMenuSelectedIndex = (selectedIndex: number): number => (selectedIndex < 0 ? -1 : Math.min(selectedIndex, addMenuItems.length - 1))
