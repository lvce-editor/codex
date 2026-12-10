// cspell:ignore xhigh

import type { ReasoningEffortOption } from '../CodexTypes/CodexTypes.ts'
import type { ComposerSettingsState } from '../ComposerSettings/ComposerSettings.ts'
import { getCurrentModel } from '../GetCurrentModel/GetCurrentModel.ts'

export const getEffortOptions = (
  state: Readonly<ComposerSettingsState>,
): readonly ReasoningEffortOption[] =>
  getCurrentModel(state)?.supportedReasoningEfforts || []
