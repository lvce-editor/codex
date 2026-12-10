// cspell:ignore xhigh

import type { ComposerSettingsState } from '../ComposerSettings/ComposerSettings.ts'
import { getCurrentModel } from '../GetCurrentModel/GetCurrentModel.ts'

export const getCurrentEffort = (
  state: Readonly<ComposerSettingsState>,
): string =>
  state.selectedEffort ||
  state.settings?.reasoningEffort ||
  getCurrentModel(state)?.defaultReasoningEffort ||
  ''
