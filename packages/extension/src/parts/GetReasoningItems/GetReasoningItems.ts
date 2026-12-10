import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getCurrentEffort } from '../GetCurrentEffort/GetCurrentEffort.ts'
import { getEffortLabel } from '../GetEffortLabel/GetEffortLabel.ts'
import { getEffortOptions } from '../GetEffortOptions/GetEffortOptions.ts'

export const getReasoningItems = (
  state: Readonly<CodexViewState>,
): readonly SlashMenuItem[] => {
  const current = getCurrentEffort(state)
  return getEffortOptions(state).map((option) => ({
    checked: option.reasoningEffort === current,
    description: option.description,
    hasSubmenu: false,
    icon: 'reasoning',
    id: `reasoning:${option.reasoningEffort}`,
    label: getEffortLabel(option.reasoningEffort),
  }))
}
