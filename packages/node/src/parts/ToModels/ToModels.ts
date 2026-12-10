import type { CodexModel } from '../AppServerTypes/AppServerTypes.ts'
import { isRecord } from '../IsRecord/IsRecord.ts'
import { toModel } from '../ToModel/ToModel.ts'

export const toModels = (response: unknown): readonly CodexModel[] => {
  const data = isRecord(response) ? response.data : undefined
  if (!Array.isArray(data)) {
    return []
  }
  return data
    .map(toModel)
    .filter((model): model is CodexModel => Boolean(model))
}
