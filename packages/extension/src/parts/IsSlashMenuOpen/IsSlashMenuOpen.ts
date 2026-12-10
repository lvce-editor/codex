import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getSlashMenuItems } from '../GetSlashMenuItems/GetSlashMenuItems.ts'

export const isSlashMenuOpen = (state: Readonly<CodexViewState>): boolean =>
  getSlashMenuItems(state).length > 0
