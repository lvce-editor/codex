// cspell:ignore menuitemradio

import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { getRateLimitRows } from '../GetRateLimitRows/GetRateLimitRows.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderBar } from '../RenderBar/RenderBar.ts'
import { span } from '../Span/Span.ts'

export const renderRateLimits = (
  state: Readonly<CodexViewState>,
): TreeNode[] => {
  const { error, loading, rateLimits } = state.statusPanel
  if (loading) {
    return [paragraph('CodexStatusPanelMessage', 'Loading rate limits…')]
  }
  if (error) {
    return [
      paragraph(
        'CodexStatusPanelMessage CodexStatusPanelError',
        `Rate limits are unavailable: ${error}`,
      ),
    ]
  }
  const rows = rateLimits ? getRateLimitRows(rateLimits) : []
  if (rows.length === 0) {
    return [
      paragraph('CodexStatusPanelMessage', 'No rate limit data available.'),
    ]
  }
  return rows.map((row) =>
    div('CodexStatusPanelRow CodexRateLimitRow', [
      span('CodexRateLimitLabel', row.label),
      renderBar(row.bar),
      span('CodexRateLimitRemaining', row.remaining),
      span('CodexRateLimitReset', row.reset),
    ]),
  )
}
