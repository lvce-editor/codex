import type { RateLimitInfo } from '../ClaudeTypes/ClaudeTypes.ts'
import { formatResetTime } from '../FormatResetTime/FormatResetTime.ts'

export const getResetSentence = (
  rateLimit: Readonly<RateLimitInfo>,
): string => {
  const time = formatResetTime(rateLimit.resetsAt)
  return time ? ` It resets ${time}.` : ''
}
