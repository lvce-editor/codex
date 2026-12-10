// cspell:ignore xhigh

import type { ComposerSettingsState } from '../ComposerSettings/ComposerSettings.ts'
import { getCurrentModel } from '../GetCurrentModel/GetCurrentModel.ts'

export const getCurrentModelId = (
  state: Readonly<ComposerSettingsState>,
): string =>
  getCurrentModel(state)?.id ||
  state.selectedModel ||
  state.settings?.model ||
  ''
