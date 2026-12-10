// cspell:ignore menuitemradio

import type { AccountStatus } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { getAccountLabel } from '../GetAccountLabel/GetAccountLabel.ts'
import { span } from '../Span/Span.ts'

export const renderAccount = (
  account: Readonly<AccountStatus> | null,
): TreeNode[] => {
  const label = account ? getAccountLabel(account) : ''
  return label ? [span('ClaudeAccount', label)] : []
}
