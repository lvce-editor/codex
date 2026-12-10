import type {
  CodexModel,
  ReasoningEffortOption,
} from '../AppServerTypes/AppServerTypes.ts'
import { asString } from '../AsString/AsString.ts'
import { isRecord } from '../IsRecord/IsRecord.ts'
import { toEffortOption } from '../ToEffortOption/ToEffortOption.ts'

export const toModel = (value: unknown): CodexModel | undefined => {
  if (!isRecord(value) || typeof value.id !== 'string' || value.hidden) {
    return undefined
  }
  const efforts = Array.isArray(value.supportedReasoningEfforts)
    ? value.supportedReasoningEfforts
    : []
  return {
    defaultReasoningEffort: asString(value.defaultReasoningEffort),
    description: asString(value.description),
    displayName: asString(value.displayName) || value.id,
    id: value.id,
    isDefault: value.isDefault === true,
    model: asString(value.model) || value.id,
    supportedReasoningEfforts: efforts
      .map(toEffortOption)
      .filter((option): option is ReasoningEffortOption => Boolean(option)),
  }
}
