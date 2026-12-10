import type {
  RateLimitInfo,
  RateLimitStatus,
} from '../ClaudeTypes/ClaudeTypes.ts'
import { getNumber } from '../GetNumber/GetNumber.ts'
import { getString } from '../GetString/GetString.ts'
import {
  isRecord,
  rateLimitStatuses,
} from '../StreamJsonParser/StreamJsonParser.ts'

export const parseRateLimitInfo = (value: unknown): RateLimitInfo | null => {
  if (!isRecord(value)) {
    return null
  }
  const status = getString(value, 'status')
  if (!rateLimitStatuses.includes(status)) {
    return null
  }
  const utilization = getNumber(value, 'utilization', -1)
  return {
    rateLimitType: getString(value, 'rateLimitType'),
    resetsAt: getNumber(value, 'resetsAt', 0),
    status: status as RateLimitStatus,
    // Accept both a 0-1 fraction and a 0-100 percentage.
    utilization:
      utilization > 0 && utilization <= 1 ? utilization * 100 : utilization,
  }
}
