// cspell:ignore menuitemradio

import type { AccountStatus, ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { canRetryEntry } from '../CanRetryEntry/CanRetryEntry.ts'
import { getEntryErrorMessage } from '../GetEntryErrorMessage/GetEntryErrorMessage.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderRetryButton } from '../RenderRetryButton/RenderRetryButton.ts'

export const renderEntryError = (entry: Readonly<ClaudeEntry>, account: Readonly<AccountStatus> | null, busy: boolean): TreeNode[] => {
  const retry = canRetryEntry(entry) ? [renderRetryButton(entry.id, busy)] : []
  if (!entry.error) {
    return retry
  }
  return [
    paragraph('ClaudeErrorMessage', getEntryErrorMessage(entry, account)),
    ...(entry.errorDetail ? [paragraph('ClaudeErrorDetail', entry.errorDetail)] : []),
    ...retry,
  ]
}
