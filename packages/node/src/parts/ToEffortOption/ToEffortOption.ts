import type { ReasoningEffortOption } from '../AppServerTypes/AppServerTypes.ts'
import { asString } from '../AsString/AsString.ts'
import { isRecord } from '../IsRecord/IsRecord.ts'

export const toEffortOption = (
  value: unknown,
): ReasoningEffortOption | undefined => {
  if (!isRecord(value) || typeof value.reasoningEffort !== 'string') {
    return undefined
  }
  return {
    description: asString(value.description),
    reasoningEffort: value.reasoningEffort,
  }
}
