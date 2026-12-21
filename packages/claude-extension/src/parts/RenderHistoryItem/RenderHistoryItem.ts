// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ChatHistoryItem } from '../ChatHistory/ChatHistory.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { renderMatchedText } from '../RenderMatchedText/RenderMatchedText.ts'
import { span } from '../Span/Span.ts'

const getLabel = (item: Readonly<ChatHistoryItem>): string => {
  if (item.current) {
    return `${item.title} (current)`
  }
  if (item.running) {
    return `${item.title} (running)`
  }
  return item.title
}

export const renderHistoryItem = (item: Readonly<ChatHistoryItem>, selected = false): TreeNode => {
  const label = getLabel(item)
  return element(
    VirtualDomElements.Button,
    [
      'ClaudeMenuItem',
      'ClaudeHistoryItem',
      ...(item.current ? ['ClaudeHistoryItemCurrent'] : []),
      ...(item.bookmarked ? ['ClaudeHistoryItemBookmarked'] : []),
      ...(item.running ? ['ClaudeHistoryItemRunning'] : []),
      // The item that Enter resumes.
      ...(selected ? ['ClaudeMenuItemSelected', 'ClaudeHistoryItemSelected'] : []),
    ].join(' '),
    [
      // The parts of the title that the search text matches are bold.
      renderMatchedText('ClaudeHistoryItemTitle', 'ClaudeHistoryItemMatch', item.title, item.matches),
      // A turn that keeps running while another chat is shown.
      ...(item.running ? [span('ClaudeHistoryItemSpinner', '')] : []),
      ...(item.time ? [span('ClaudeHistoryItemTime', item.time)] : []),
    ],
    {
      ...(item.current && { ariaCurrent: 'true' }),
      name: `history:${item.id}`,
      onClick: 'handleClick',
      role: 'menuitem',
      title: label,
    },
  )
}
