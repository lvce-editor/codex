import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'
import { maximumResultLines } from '../ToolSummary/ToolSummary.ts'

const renderAddedLine = (line: string, index: number): TreeNode =>
  div('ClaudeDiffLine ClaudeDiffLineAdded', [span('ClaudeDiffLineNumber', String(index + 1)), span('ClaudeDiffLineText', line)])

const getToggleLabel = (expanded: boolean, hidden: number): string => {
  if (expanded) {
    return 'Show less'
  }
  return hidden === 1 ? 'Show 1 more line' : `Show ${hidden} more lines`
}

/**
The content of a file written by the Write tool as added lines with line
numbers, like the Claude Code VS Code extension shows it. Long files show their
first lines and a button to show the rest. Without lines, emptyText is shown,
such as Empty file.
*/
export const renderWritePreview = (lines: readonly string[], toggleName: string, expanded: boolean, emptyText = 'Empty file'): TreeNode => {
  if (lines.length === 0) {
    return div('ClaudeWritePreview ClaudeWritePreviewEmpty', [span('ClaudeWritePreviewEmptyText', emptyText)])
  }
  const hidden = lines.length - maximumResultLines
  const visible = !expanded && hidden > 0 ? lines.slice(0, maximumResultLines) : lines
  const rows = div('ClaudeWritePreviewLines', visible.map(renderAddedLine))
  if (hidden <= 0) {
    return div('ClaudeWritePreview', [rows])
  }
  const label = getToggleLabel(expanded, hidden)
  const toggle = element(VirtualDomElements.Button, 'ClaudeWritePreviewToggle', [textNode(expanded ? 'Show less' : 'Show more')], {
    ariaExpanded: expanded,
    ariaLabel: label,
    name: toggleName,
    onClick: 'handleClick',
    title: label,
  })
  return div('ClaudeWritePreview', [rows, toggle])
}
