// cspell:ignore menuitemradio

import type { AccountStatus, ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { canRetryEntry } from '../CanRetryEntry/CanRetryEntry.ts'
import { div } from '../Div/Div.ts'
import { getEntryErrorHint } from '../GetEntryErrorHint/GetEntryErrorHint.ts'
import { getEntryErrorMessage } from '../GetEntryErrorMessage/GetEntryErrorMessage.ts'
import { isCliErrorKind } from '../IsCliErrorKind/IsCliErrorKind.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderErrorCopyButton } from '../RenderErrorCopyButton/RenderErrorCopyButton.ts'
import { renderExitErrorBanner } from '../RenderExitErrorBanner/RenderExitErrorBanner.ts'
import { renderRetryButton } from '../RenderRetryButton/RenderRetryButton.ts'

/**
The text under the headline of an error row: the friendly hint of a CLI error,
or the technical detail of another error.
*/
const renderSecondaryText = (entry: Readonly<ClaudeEntry>): TreeNode[] => {
  if (isCliErrorKind(entry.errorKind)) {
    const hint = getEntryErrorHint(entry)
    return hint ? [paragraph('ClaudeErrorHint', hint)] : []
  }
  return entry.errorDetail ? [paragraph('ClaudeErrorDetail', entry.errorDetail)] : []
}

/**
The error of a failed prompt. A CLI process that exited with an error shows
a banner, which is hidden once the user dismisses it. A failed turn also
offers Try again, which stays after the banner is dismissed.

Other errors, such as an overloaded API, are one row like in the Claude Code
VS Code extension: the message of the CLI, then Copy and Try again.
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
    div('ClaudeErrorRow', [
      paragraph('ClaudeErrorMessage', getEntryErrorMessage(entry, account)),
      ...renderSecondaryText(entry),
      div('ClaudeErrorActions', [renderErrorCopyButton(entry.id), ...retry]),
    ]),
  ]
}
