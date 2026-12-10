import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getCurrentModelId } from '../GetCurrentModelId/GetCurrentModelId.ts'

export const getModelItems = (
  state: Readonly<CodexViewState>,
): readonly SlashMenuItem[] => {
  const current = getCurrentModelId(state)
  return state.models.map((model) => ({
    checked: model.id === current,
    description: model.description,
    hasSubmenu: false,
    icon: 'model',
    id: `model:${model.id}`,
    label: model.displayName,
  }))
}
