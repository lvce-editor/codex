import type { RateLimitWindow } from '../AppServerTypes/AppServerTypes.ts'
import { asNullableNumber } from '../AsNullableNumber/AsNullableNumber.ts'
import { isRecord } from '../IsRecord/IsRecord.ts'

export const toWindow = (value: unknown): RateLimitWindow | null => {
  if (!isRecord(value)) {
    return null
  }
  const usedPercent = asNullableNumber(value.usedPercent)
  if (usedPercent === null) {
    return null
  }
  return {
    resetsAt: asNullableNumber(value.resetsAt),
    usedPercent,
    windowDurationMins: asNullableNumber(value.windowDurationMins),
  }
}
