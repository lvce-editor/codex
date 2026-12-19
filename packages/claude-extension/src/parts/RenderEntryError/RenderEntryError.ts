// cspell:ignore menuitemradio

import type { AccountStatus, ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { getEntryErrorMessage } from '../GetEntryErrorMessage/GetEntryErrorMessage.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderExitErrorBanner } from '../RenderExitErrorBanner/RenderExitErrorBanner.ts'

/**
The error of a failed prompt. A CLI process that exited with an error shows
a banner, which is hidden once the user dismisses it.
*/
export const renderEntryError = (
  entry: Readonly<ClaudeEntry>,
  account: Readonly<AccountStatus> | null,
  dismissedErrors: readonly string[] = [],
): TreeNode[] => {
  if (!entry.error) {
    return []
  }
  if (entry.errorKind === 'exitCode') {
    return dismissedErrors.includes(entry.id) ? [] : [renderExitErrorBanner(entry)]
  }
  return [
    paragraph('ClaudeErrorMessage', getEntryErrorMessage(entry, account)),
    ...(entry.errorDetail ? [paragraph('ClaudeErrorDetail', entry.errorDetail)] : []),
  ]
}
