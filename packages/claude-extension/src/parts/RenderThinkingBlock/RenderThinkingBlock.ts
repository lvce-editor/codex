import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { RunStatus, ThinkingBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getThinkingLabel } from '../GetThinkingLabel/GetThinkingLabel.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { span } from '../Span/Span.ts'

/**
A thinking row above the answer. It is collapsed by default; expanded, it shows
the thinking text. A redacted thinking has no text, so its row is not a button.
`toggleName` is the click name of the row, and `expanded` tells whether its text
is shown.
*/
export const renderThinkingBlock = (block: Readonly<ThinkingBlock>, toggleName: string, expanded: boolean, entryStatus: RunStatus): TreeNode => {
  const label = getThinkingLabel(block, entryStatus)
  const className =
    entryStatus === 'running' && block.streaming ? 'ClaudeTimelineItem ClaudeThinking ClaudeThinkingStreaming' : 'ClaudeTimelineItem ClaudeThinking'
  if (block.redacted) {
    return div(`${className} ClaudeThinkingRedacted`, [div('ClaudeThinkingHeader', [span('ClaudeThinkingLabel', label)])])
  }
  const toggleLabel = `${expanded ? 'Hide' : 'Show'} the thinking`
  const header = element(
    VirtualDomElements.Button,
    'ClaudeThinkingHeader',
    [
      span('ClaudeThinkingLabel', label),
      element(VirtualDomElements.Span, expanded ? 'ClaudeAgentChevron ClaudeAgentChevronExpanded' : 'ClaudeAgentChevron', []),
    ],
    {
      ariaExpanded: expanded,
      ariaLabel: toggleLabel,
      name: toggleName,
      onClick: 'handleClick',
      title: toggleLabel,
    },
  )
  const details = expanded && block.text ? [paragraph('ClaudeThinkingText', block.text)] : []
  return div(expanded ? `${className} ClaudeThinkingExpanded` : className, [header, ...details])
}
