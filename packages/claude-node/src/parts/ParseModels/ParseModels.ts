import type { CliModel } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const maximumModels = 100

const toCliModel = (model: unknown): CliModel | undefined => {
  if (!isRecord(model)) {
    return undefined
  }
  const value = getString(model, 'value').trim()
  if (!value) {
    return undefined
  }
  return {
    description: getString(model, 'description').trim(),
    displayName: getString(model, 'displayName').trim(),
    resolvedModel: getString(model, 'resolvedModel').trim(),
    value,
  }
}

/**
Reads the models of the initialize control response of the Claude CLI, such
as `{ value: 'opus', displayName: 'Opus 5.5', resolvedModel: 'claude-opus-5-5' }`.
Entries without a value are skipped, and each value is listed once.
*/
export const parseModels = (models: unknown): readonly CliModel[] => {
  if (!Array.isArray(models)) {
    return []
  }
  const result: CliModel[] = []
  const values = new Set<string>()
  for (const model of models) {
    const cliModel = toCliModel(model)
    if (!cliModel || values.has(cliModel.value)) {
      continue
    }
    values.add(cliModel.value)
    result.push(cliModel)
    if (result.length === maximumModels) {
      break
    }
  }
  return result
}
