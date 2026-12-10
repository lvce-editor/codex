// cspell:ignore xhigh

import type { CodexModel } from '../CodexTypes/CodexTypes.ts'

export const findModel = (
  models: readonly CodexModel[],
  id: string,
): CodexModel | undefined =>
  models.find((model) => model.id === id || model.model === id)
