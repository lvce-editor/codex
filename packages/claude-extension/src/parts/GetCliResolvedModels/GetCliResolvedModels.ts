import type { ResolvedModels } from '../ClaudeModels/ClaudeModels.ts'
import type { CliModel } from '../ClaudeTypes/ClaudeTypes.ts'
import { findClaudeModel } from '../ClaudeModels/ClaudeModels.ts'

/**
The model ids that the initialize response of the Claude CLI resolves the
model choices to, such as `{ '': 'claude-opus-5-5', opus: 'claude-opus-5-5' }`,
so that the Model menu and button name the models before the first prompt.
The CLI calls its default model "default", which is the empty choice here.
Choices that the Model menu does not offer are left out.
*/
export const getCliResolvedModels = (models: readonly CliModel[]): ResolvedModels => {
  const resolved: Record<string, string> = {}
  for (const model of models) {
    const choice = model.value === 'default' ? '' : model.value
    if (model.resolvedModel && findClaudeModel(choice)) {
      resolved[choice] = model.resolvedModel
    }
  }
  return resolved
}
