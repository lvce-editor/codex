import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getCommandItems } from '../GetCommandItems/GetCommandItems.ts'
import { getModelItems } from '../GetModelItems/GetModelItems.ts'
import { getReasoningItems } from '../GetReasoningItems/GetReasoningItems.ts'

export const getSlashMenuItems = (
  state: Readonly<CodexViewState>,
): readonly SlashMenuItem[] => {
  if (state.mode !== 'list') {
    return []
  }
  if (state.slashMenu.submenu === 'model') {
    return getModelItems(state)
  }
  if (state.slashMenu.submenu === 'reasoning') {
    return getReasoningItems(state)
  }
  if (state.prompt === state.slashMenu.dismissedPrompt) {
    return []
  }
  return getCommandItems(state)
}
