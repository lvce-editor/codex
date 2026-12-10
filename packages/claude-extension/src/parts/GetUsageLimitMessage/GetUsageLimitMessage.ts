import type {
  AccountStatus,
  RateLimitInfo,
} from '../ClaudeTypes/ClaudeTypes.ts'
import { getLimitName } from '../GetLimitName/GetLimitName.ts'
import { getResetSentence } from '../GetResetSentence/GetResetSentence.ts'
import { getUpgradeSentence } from '../GetUpgradeSentence/GetUpgradeSentence.ts'

export const getUsageLimitMessage = (
  rateLimit: Readonly<RateLimitInfo> | null,
  account: Readonly<AccountStatus> | null,
): string => {
  const name = getLimitName(rateLimit?.rateLimitType || '')
  const reset = rateLimit ? getResetSentence(rateLimit) : ''
  return `You've hit your ${name}.${reset}${getUpgradeSentence(account)}`
}
