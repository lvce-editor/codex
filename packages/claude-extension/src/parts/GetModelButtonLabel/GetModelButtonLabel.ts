import type { ResolvedModels } from '../ClaudeModels/ClaudeModels.ts'
import { findClaudeEffort, findClaudeModel } from '../ClaudeModels/ClaudeModels.ts'
import { getModelDisplayName } from '../GetModelDisplayName/GetModelDisplayName.ts'

/**
The name of a model choice: the model that the CLI last answered with for it,
like "Opus 5.5", or else the name of the choice, like "Opus" or "Default".
*/
export const getModelChoiceName = (value: string, resolvedModels: ResolvedModels): string => {
  const resolved = resolvedModels[value]
  if (resolved) {
    return getModelDisplayName(resolved)
  }
  return findClaudeModel(value)?.label ?? 'Default'
}

/**
The text of the Model button, like "Opus 5.5 Medium". It shows the model that
the CLI answers with once a prompt reported it. The effort is left out while
it is the default, and an unknown model choice is the default model.
*/
export const getModelButtonLabel = (selectedModel: string, selectedEffort: string, resolvedModels: ResolvedModels = {}): string => {
  const value = findClaudeModel(selectedModel) ? selectedModel : ''
  const effort = findClaudeEffort(selectedEffort)
  return [getModelChoiceName(value, resolvedModels), effort?.value ? effort.label : ''].filter(Boolean).join(' ')
}
