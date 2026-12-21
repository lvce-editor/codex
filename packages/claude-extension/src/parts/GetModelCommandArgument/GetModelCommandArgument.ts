import { findClaudeModel } from '../ClaudeModels/ClaudeModels.ts'

const modelCommandPattern = /^\/model\s+(\S+)$/

/**
The model that a prompt chooses with the `/model` command, such as `haiku` for
`/model haiku`. It is empty for a bare `/model`, for more than one argument,
and for an argument that is not a model of the Model menu, so that the Model
button only shows a model that the view knows.
*/
export const getModelCommandArgument = (prompt: string): string => {
  const value = modelCommandPattern.exec(prompt.trim())?.[1] ?? ''
  return findClaudeModel(value) ? value : ''
}
