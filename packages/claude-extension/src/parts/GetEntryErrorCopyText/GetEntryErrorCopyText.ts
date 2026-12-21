import type { AccountStatus, ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import { getEntryErrorMessage } from '../GetEntryErrorMessage/GetEntryErrorMessage.ts'
import { isCliErrorKind } from '../IsCliErrorKind/IsCliErrorKind.ts'

/**
The text that the Copy button of an error row copies: its message, and the
technical detail of errors that have one. The friendly hint is not copied.
*/
export const getEntryErrorCopyText = (entry: Readonly<ClaudeEntry>, account: Readonly<AccountStatus> | null): string => {
  const message = getEntryErrorMessage(entry, account)
  const detail = isCliErrorKind(entry.errorKind) ? '' : entry.errorDetail
  return detail && detail !== message ? `${message}\n${detail}` : message
}
