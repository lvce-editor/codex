// cspell:ignore ultracode

import type { ModelMenuGroup } from '../ClaudeModels/ClaudeModels.ts'

const modelMenuGroups: readonly ModelMenuGroup[] = ['effort', 'model', 'ultracode']

export interface ModelChoice {
  readonly group: ModelMenuGroup
  // The model or effort value, or an empty string for the CLI default.
  readonly value: string
}

/**
Reads the row of the Model menu that was clicked, from its name without the
"modelChoice:" prefix, such as "model:opus", "effort:default" or
"ultracode:on".
*/
export const getModelChoice = (rest: string): ModelChoice | undefined => {
  const separator = rest.indexOf(':')
  const group = modelMenuGroups.find((name) => name === rest.slice(0, separator))
  const value = rest.slice(separator + 1)
  if (separator === -1 || group === undefined) {
    return undefined
  }
  return { group, value: value === 'default' ? '' : value }
}
