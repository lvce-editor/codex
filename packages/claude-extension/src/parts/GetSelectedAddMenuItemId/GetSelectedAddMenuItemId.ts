import type { AddMenuItemId } from '../Attachments/Attachments.ts'
import { addMenuItems } from '../Attachments/Attachments.ts'
import { getAddMenuSelectedIndex } from '../GetAddMenuSelectedIndex/GetAddMenuSelectedIndex.ts'

/**
The id of the highlighted item of the add menu, or undefined while no item is
highlighted.
*/
export const getSelectedAddMenuItemId = (selectedIndex: number): AddMenuItemId | undefined => {
  const index = getAddMenuSelectedIndex(selectedIndex)
  return index === -1 ? undefined : addMenuItems[index].id
}
