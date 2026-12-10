import type { AccountStatus, ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import { getUsageLimitMessage } from '../GetUsageLimitMessage/GetUsageLimitMessage.ts'

/**
The actionable message shown for a failed prompt.
*/
export const getEntryErrorMessage = (
  entry: Readonly<ClaudeEntry>,
  account: Readonly<AccountStatus> | null,
): string => {
  if (entry.errorKind === 'usageLimit') {
    return getUsageLimitMessage(entry.rateLimit, account)
  }
  return entry.error
}
