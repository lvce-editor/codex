// cspell:ignore xhigh

import type { ComposerSettingsState } from '../ComposerSettings/ComposerSettings.ts'
import { getCurrentEffort } from '../GetCurrentEffort/GetCurrentEffort.ts'
import { getCurrentModel } from '../GetCurrentModel/GetCurrentModel.ts'
import { getEffortLabel } from '../GetEffortLabel/GetEffortLabel.ts'

export const getModelLabel = (
  state: Readonly<ComposerSettingsState>,
): string => {
  const model = getCurrentModel(state)
  const name =
    model?.displayName || state.selectedModel || state.settings?.model || ''
  return [name, getEffortLabel(getCurrentEffort(state))]
    .filter(Boolean)
    .join(' ')
}
