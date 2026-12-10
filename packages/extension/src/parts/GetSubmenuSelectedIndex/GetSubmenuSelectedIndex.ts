import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'

export const getSubmenuSelectedIndex = (
  state: Readonly<CodexViewState>,
): number => {
  const index = getSlashMenuItems(state).findIndex((item) => item.checked)
  return Math.max(0, index)
}
