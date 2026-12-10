// cspell:ignore menuitemradio

import type { AccountStatus, ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { getEntryErrorMessage } from '../GetEntryErrorMessage/GetEntryErrorMessage.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'

export const renderEntryError = (
  entry: Readonly<ClaudeEntry>,
  account: Readonly<AccountStatus> | null,
): TreeNode[] => {
  if (!entry.error) {
    return []
  }
  return [
    paragraph('ClaudeErrorMessage', getEntryErrorMessage(entry, account)),
    ...(entry.errorDetail
      ? [paragraph('ClaudeErrorDetail', entry.errorDetail)]
      : []),
  ]
}
