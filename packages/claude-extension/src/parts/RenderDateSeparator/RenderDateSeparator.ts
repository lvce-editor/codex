// cspell:ignore menuitemradio

import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { span } from '../Span/Span.ts'

/**
The date between two wavy lines, like in the Claude Code VS Code extension.
*/
export const renderDateSeparator = (label: string): TreeNode =>
  div(
    'ClaudeDateSeparator',
    [
      div('ClaudeDateSeparatorLine', []),
      span('ClaudeDateSeparatorLabel', label),
      div('ClaudeDateSeparatorLine', []),
    ],
    { ariaLabel: label, role: 'separator' },
  )
