// cspell:ignore menuitemradio

import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { span } from '../Span/Span.ts'

export const renderSettingRow = (label: string, value: string): TreeNode[] =>
  value
    ? [
        div('CodexStatusPanelRow CodexStatusSettingRow', [
          span('CodexRateLimitLabel', label),
          span('CodexStatusSettingValue', value),
        ]),
      ]
    : []
