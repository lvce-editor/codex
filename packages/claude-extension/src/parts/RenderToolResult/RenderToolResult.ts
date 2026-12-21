import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ToolResultRow } from '../GetToolResultTable/GetToolResultTable.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { getToolResultLines } from '../GetToolResultLines/GetToolResultLines.ts'
import { getToolResultPreview } from '../GetToolResultPreview/GetToolResultPreview.ts'
import { isToolResultClamped } from '../IsToolResultClamped/IsToolResultClamped.ts'
import { textNode } from '../TextNode/TextNode.ts'
import { maximumToolResultLines } from '../ToolSummary/ToolSummary.ts'

// The expanded state of a tool result is kept apart from the expanded state of
// the tool call itself, so that Show more on a result does not collapse an
// Agent call that has the same id.
export const getToolResultKey = (id: string): string => `result:${id}`

export const getToggleToolResultName = (id: string): string => `toggleTool:${getToolResultKey(id)}`

const getToggleLabel = (expanded: boolean, hidden: number): string => {
  if (expanded) {
    return 'Show less'
  }
  return hidden === 1 ? 'Show 1 more line' : `Show ${hidden} more lines`
}

/**
The output of a tool call. Long output shows its first lines and a button to
show the rest, and wraps instead of scrolling sideways.
*/
export const renderToolResult = (result: string, toggleName: string, expanded: boolean): TreeNode[] => {
  const text = getToolResultPreview(result, expanded)
  if (!text) {
    return []
  }
  const pre = element(VirtualDomElements.Pre, 'ClaudeToolResult', [textNode(text)])
  if (!isToolResultClamped(result)) {
    return [pre]
  }
  const hidden = getToolResultLines(result).length - maximumToolResultLines
  const label = getToggleLabel(expanded, hidden)
  const toggle = element(VirtualDomElements.Button, 'ClaudeToolResultToggle', [textNode(expanded ? 'Show less' : 'Show more')], {
    ariaExpanded: expanded,
    ariaLabel: label,
    name: toggleName,
    onClick: 'handleClick',
    title: label,
  })
  return [pre, toggle]
}

const renderToolResultRow = (row: Readonly<ToolResultRow>): TreeNode =>
  element(VirtualDomElements.Tr, '', [
    element(VirtualDomElements.Td, 'ClaudeToolResultKey', [textNode(row.key)]),
    element(VirtualDomElements.Td, 'ClaudeToolResultValue', [textNode(row.value)]),
  ])

/**
The result of a tool call that is a flat JSON object, as one key/value row per
property.
*/
export const renderToolResultTable = (rows: readonly ToolResultRow[]): TreeNode =>
  element(VirtualDomElements.Table, 'ClaudeToolResultTable', rows.map(renderToolResultRow))
