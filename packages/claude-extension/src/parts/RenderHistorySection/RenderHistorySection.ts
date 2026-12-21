// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ChatHistorySection } from '../ChatHistory/ChatHistory.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { renderHistoryItem } from '../RenderHistoryItem/RenderHistoryItem.ts'
import { span } from '../Span/Span.ts'

export const toggleArchivedSessionsName = 'toggleArchivedSessions'

/**
The header of a collapsible section is a button that folds or unfolds its
items. The count is the number of items shown, so a search shows its matches.
*/
const renderCollapsibleHeader = (section: Readonly<ChatHistorySection>): TreeNode => {
  const label = `${section.title} · ${section.items.length}`
  return element(VirtualDomElements.Button, 'ClaudeHistorySectionTitle ClaudeHistorySectionToggle', [span('ClaudeHistorySectionLabel', label)], {
    ariaExpanded: !section.collapsed,
    ariaLabel: label,
    name: toggleArchivedSessionsName,
    onClick: 'handleClick',
    title: section.collapsed ? `Expand ${section.title}` : `Collapse ${section.title}`,
  })
}

export const renderHistorySection = (section: Readonly<ChatHistorySection>, selectedId = ''): TreeNode => {
  if (section.collapsible) {
    return div('ClaudeHistorySection', [
      renderCollapsibleHeader(section),
      ...(section.collapsed ? [] : section.items.map((item) => renderHistoryItem(item, item.id === selectedId))),
    ])
  }
  return div('ClaudeHistorySection', [
    span('ClaudeHistorySectionTitle', section.title),
    ...section.items.map((item) => renderHistoryItem(item, item.id === selectedId)),
  ])
}
