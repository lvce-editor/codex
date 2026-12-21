import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CompactBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getCompactLabel } from '../GetCompactLabel/GetCompactLabel.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { span } from '../Span/Span.ts'

/**
Where the conversation was compacted: its label between two wavy lines, like
the date separator, as in the Claude Code VS Code extension. With a summary,
the label is a button with an arrow that shows the summary below it, so the row
is not a separator then: a separator cannot hold a button.
`toggleName` is the click name of the button, and `expanded` tells whether the
summary is shown.
*/
export const renderCompactBoundary = (block: Readonly<CompactBlock>, toggleName: string, expanded: boolean): TreeNode => {
  const label = getCompactLabel(block)
  const line = (): TreeNode => div('ClaudeDateSeparatorLine', [])
  if (!block.summary) {
    return div('ClaudeCompactBoundary', [div('ClaudeDateSeparator ClaudeCompactSeparator', [line(), span('ClaudeCompactLabel', label), line()])], {
      ariaLabel: label,
      role: 'separator',
    })
  }
  const toggleLabel = `${expanded ? 'Hide' : 'Show'} the summary`
  const header = element(
    VirtualDomElements.Button,
    'ClaudeCompactToggle',
    [
      span('ClaudeCompactLabel', label),
      element(VirtualDomElements.Span, expanded ? 'ClaudeAgentChevron ClaudeAgentChevronExpanded' : 'ClaudeAgentChevron', []),
    ],
    {
      ariaExpanded: expanded,
      ariaLabel: `${label}. ${toggleLabel}`,
      name: toggleName,
      onClick: 'handleClick',
      title: toggleLabel,
    },
  )
  const summary = expanded ? [paragraph('ClaudeCompactSummary', block.summary)] : []
  return div(expanded ? 'ClaudeCompactBoundary ClaudeCompactBoundaryExpanded' : 'ClaudeCompactBoundary', [
    div('ClaudeDateSeparator ClaudeCompactSeparator', [line(), header, line()]),
    ...summary,
  ])
}
