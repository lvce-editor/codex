import type { SlashCommand } from '../SlashCommands/SlashCommands.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import { getCurrentEffort } from '../GetCurrentEffort/GetCurrentEffort.ts'
import { getEffortLabel } from '../GetEffortLabel/GetEffortLabel.ts'
import { getModelLabel } from '../GetModelLabel/GetModelLabel.ts'

export const getDescription = (
  state: Readonly<CodexViewState>,
  candidate: Readonly<SlashCommand>,
): string => {
  if (candidate.id === 'model') {
    return getModelLabel(state) || candidate.description
  }
  if (candidate.id === 'reasoning') {
    return getEffortLabel(getCurrentEffort(state)) || candidate.description
  }
  return candidate.description
}
