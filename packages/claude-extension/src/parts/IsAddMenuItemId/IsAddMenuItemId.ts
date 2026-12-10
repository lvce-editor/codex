import type { AddMenuItemId } from '../Attachments/Attachments.ts'
import { addMenuItems } from '../Attachments/Attachments.ts'

export const isAddMenuItemId = (id: string): id is AddMenuItemId =>
  addMenuItems.some((item) => item.id === id)
