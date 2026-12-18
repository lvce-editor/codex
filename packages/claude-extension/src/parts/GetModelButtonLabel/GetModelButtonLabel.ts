import { findClaudeEffort, findClaudeModel } from '../ClaudeModels/ClaudeModels.ts'

/**
The text of the Model button, like "Opus Medium". The effort is left out while
it is the default, and an unknown model shows the default model.
*/
export const getModelButtonLabel = (selectedModel: string, selectedEffort: string): string => {
  const model = findClaudeModel(selectedModel) ?? findClaudeModel('')
  const effort = findClaudeEffort(selectedEffort)
  return [model?.label ?? 'Default', effort?.value ? effort.label : ''].filter(Boolean).join(' ')
}
