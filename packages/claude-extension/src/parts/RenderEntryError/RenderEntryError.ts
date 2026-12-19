// cspell:ignore menuitemradio

import type { AccountStatus, ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { canRetryEntry } from '../CanRetryEntry/CanRetryEntry.ts'
import { getEntryErrorMessage } from '../GetEntryErrorMessage/GetEntryErrorMessage.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderExitErrorBanner } from '../RenderExitErrorBanner/RenderExitErrorBanner.ts'
import { renderRetryButton } from '../RenderRetryButton/RenderRetryButton.ts'

/**
The error of a failed prompt. A CLI process that exited with an error shows
a banner, which is hidden once the user dismisses it. A failed turn also
offers Try again, which stays after the banner is dismissed.
*/
export const renderEntryError = (
  entry: Readonly<ClaudeEntry>,
  account: Readonly<AccountStatus> | null,
  busy: boolean,
  dismissedErrors: readonly string[] = [],
): TreeNode[] => {
  const retry = canRetryEntry(entry) ? [renderRetryButton(entry.id, busy)] : []
  if (!entry.error) {
    return retry
  }
  if (entry.errorKind === 'exitCode') {
    return [...(dismissedErrors.includes(entry.id) ? [] : [renderExitErrorBanner(entry)]), ...retry]
  }
  return [
    paragraph('ClaudeErrorMessage', getEntryErrorMessage(entry, account)),
    ...(entry.errorDetail ? [paragraph('ClaudeErrorDetail', entry.errorDetail)] : []),
    ...retry,
  ]
}
