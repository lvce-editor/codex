import type { AddMenuItemId } from '../Attachments/Attachments.ts'
import { addMenuItems } from '../Attachments/Attachments.ts'
import { getAddMenuSelectedIndex } from '../GetAddMenuSelectedIndex/GetAddMenuSelectedIndex.ts'

export const getSelectedAddMenuItemId = (
  selectedIndex: number,
): AddMenuItemId =>
  addMenuItems[getAddMenuSelectedIndex(selectedIndex)]?.id || 'attachFile'
