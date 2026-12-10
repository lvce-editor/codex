import type { RateLimitInfo } from '../ClaudeTypes/ClaudeTypes.ts'
import type { UsageWarning } from '../Notices/Notices.ts'
import { formatResetTime } from '../FormatResetTime/FormatResetTime.ts'
import { getLimitName } from '../GetLimitName/GetLimitName.ts'

export const getUsageWarning = (
  rateLimit: Readonly<RateLimitInfo> | null,
): UsageWarning | undefined => {
  if (rateLimit?.status !== 'allowed_warning') {
    return undefined
  }
  const name = getLimitName(rateLimit.rateLimitType)
  const message =
    rateLimit.utilization >= 0
      ? `You've used ${Math.round(rateLimit.utilization)}% of your ${name}`
      : `You're close to your ${name}`
  return {
    key: `${rateLimit.rateLimitType}:${rateLimit.resetsAt}`,
    message,
    resetTime: formatResetTime(rateLimit.resetsAt),
  }
}
