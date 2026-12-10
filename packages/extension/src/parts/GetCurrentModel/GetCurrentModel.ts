// cspell:ignore xhigh

import type { CodexModel } from '../CodexTypes/CodexTypes.ts'
import type { ComposerSettingsState } from '../ComposerSettings/ComposerSettings.ts'
import { findModel } from '../FindModel/FindModel.ts'

export const getCurrentModel = (
  state: Readonly<ComposerSettingsState>,
): CodexModel | undefined => {
  const configuredId = state.selectedModel || state.settings?.model || ''
  return (
    (configuredId && findModel(state.models, configuredId)) ||
    (configuredId ? undefined : state.models.find((model) => model.isDefault))
  )
}
