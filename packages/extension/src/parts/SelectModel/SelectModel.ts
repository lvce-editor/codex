// cspell:ignore xhigh

import type {
  ComposerSettingsState,
  ComposerSelection,
} from '../ComposerSettings/ComposerSettings.ts'
import { findModel } from '../FindModel/FindModel.ts'

export const selectModel = (
  state: Readonly<ComposerSettingsState>,
  modelId: string,
): ComposerSelection => {
  const model = findModel(state.models, modelId)
  const effort = state.selectedEffort
  const keepsEffort =
    !effort ||
    !model ||
    model.supportedReasoningEfforts.some(
      (option) => option.reasoningEffort === effort,
    )
  return {
    selectedEffort: keepsEffort ? effort : '',
    selectedModel: model?.id || modelId,
  }
}
