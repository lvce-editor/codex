import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'

export const renderLoading = (): TreeNode =>
  div(
    'CodexLoading',
    [
      div('CodexSpinner', []),
      paragraph('CodexLoadingLabel', 'Loading sessions…'),
    ],
    { ariaLabel: 'Loading Codex sessions', role: 'status' },
  )
