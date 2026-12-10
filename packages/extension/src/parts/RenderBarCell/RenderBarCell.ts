// cspell:ignore menuitemradio

import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { span } from '../Span/Span.ts'

export const renderBarCell = (cell: string): TreeNode =>
  span(
    cell === '█'
      ? 'CodexRateLimitCell CodexRateLimitCellFilled'
      : 'CodexRateLimitCell',
    cell,
  )
