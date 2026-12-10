import type { RateLimits } from '../AppServerTypes/AppServerTypes.ts'
import { asNullableString } from '../AsNullableString/AsNullableString.ts'
import { isRecord } from '../IsRecord/IsRecord.ts'
import { toWindow } from '../ToWindow/ToWindow.ts'

export const toRateLimits = (response: unknown): RateLimits => {
  const snapshot = isRecord(response) ? response.rateLimits : undefined
  if (!isRecord(snapshot)) {
    throw new TypeError('Codex app-server returned no rate limits')
  }
  return {
    limitName: asNullableString(snapshot.limitName),
    primary: toWindow(snapshot.primary),
    secondary: toWindow(snapshot.secondary),
  }
}
