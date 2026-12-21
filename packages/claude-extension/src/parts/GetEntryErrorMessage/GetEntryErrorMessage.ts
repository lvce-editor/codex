import type { AccountStatus, ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import { getUsageLimitMessage } from '../GetUsageLimitMessage/GetUsageLimitMessage.ts'
import { isCliErrorKind } from '../IsCliErrorKind/IsCliErrorKind.ts'

/**
The headline of a failed prompt. Like the Claude Code VS Code extension, an
error of the Claude CLI or its API shows the message of the CLI, such as
'API Error: 529 Overloaded…'. A usage limit shows when it resets.
*/
export const getEntryErrorMessage = (entry: Readonly<ClaudeEntry>, account: Readonly<AccountStatus> | null): string => {
  if (entry.errorKind === 'usageLimit') {
    return getUsageLimitMessage(entry.rateLimit, account)
  }
  if (isCliErrorKind(entry.errorKind) && entry.errorDetail) {
    return entry.errorDetail
  }
  return entry.error
}
