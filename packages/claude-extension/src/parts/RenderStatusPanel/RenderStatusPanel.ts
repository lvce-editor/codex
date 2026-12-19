import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { StatusInput, StatusRow, StatusSection } from '../GetStatusSections/GetStatusSections.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getStatusSections } from '../GetStatusSections/GetStatusSections.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { span } from '../Span/Span.ts'
import { statusPanelTitle } from '../StatusPanel/StatusPanel.ts'
import { textNode } from '../TextNode/TextNode.ts'

const whitespaceRegex = /\s+/g

// A key of the row for tests, such as "session-id".
export const getStatusRowKey = (label: string): string => label.toLowerCase().replaceAll(whitespaceRegex, '-')

const renderRow = ([label, value]: StatusRow): TreeNode =>
  div('ClaudeStatusRow', [span('ClaudeStatusRowLabel', label), span('ClaudeStatusRowValue', value)], {
    'data-row': getStatusRowKey(label),
  })

const renderSection = (section: Readonly<StatusSection>): TreeNode =>
  div('ClaudeStatusSection', [element(VirtualDomElements.H3, 'ClaudeStatusSectionTitle', [textNode(section.title)]), ...section.rows.map(renderRow)])

const getError = (input: Readonly<StatusInput>): string => input.panel.report?.error || input.panel.error

export const renderStatusPanelBody = (input: Readonly<StatusInput>): TreeNode => {
  const error = getError(input)
  const errorNodes = error ? [div('ClaudeStatusError', [textNode(error)], { role: 'alert' })] : []
  const updating = input.panel.report && input.panel.loading ? [paragraph('ClaudeStatusLoading', 'Updating…')] : []
  return div('ClaudeStatusPanelBody', [...getStatusSections(input).map(renderSection), ...errorNodes, ...updating])
}

/**
The Status panel of the /status command, over the chat like the panel of the
Claude Code VS Code extension.

Like the Account & Usage panel, the overlay element always exists, hidden
while the panel is closed: the renderer adds nodes that are appended directly
to the root of the view to the parent of the root instead.
*/
export const renderStatusPanel = (input: Readonly<StatusInput>): TreeNode => {
  if (!input.panel.visible) {
    return div('ClaudeStatusOverlay ClaudeStatusOverlayHidden', [])
  }
  const title = element(VirtualDomElements.H2, 'ClaudeStatusPanelTitle', [textNode(statusPanelTitle)])
  const header = div('ClaudeStatusPanelHeader', [title, iconButton('closeStatusPanel', 'Close', 'ClaudeStatusPanelClose')])
  const panelNode = div('ClaudeStatusPanel', [header, renderStatusPanelBody(input)], {
    ariaLabel: statusPanelTitle,
    ariaModal: true,
    role: 'dialog',
    tabIndex: 0,
  })
  return div('ClaudeStatusOverlay', [panelNode])
}
