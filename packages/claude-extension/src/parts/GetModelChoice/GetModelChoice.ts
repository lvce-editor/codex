import type { ModelMenuGroup } from '../ClaudeModels/ClaudeModels.ts'

export interface ModelChoice {
  readonly group: ModelMenuGroup
  // The model or effort value, or an empty string for the CLI default.
  readonly value: string
}

/**
Reads the row of the Model menu that was clicked, from its name without the
"modelChoice:" prefix, such as "model:opus" or "effort:default".
*/
export const getModelChoice = (rest: string): ModelChoice | undefined => {
  const separator = rest.indexOf(':')
  const group = rest.slice(0, separator)
  const value = rest.slice(separator + 1)
  if (separator === -1 || (group !== 'model' && group !== 'effort')) {
    return undefined
  }
  return { group, value: value === 'default' ? '' : value }
}
