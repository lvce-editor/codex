// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ChatHistoryItem } from '../ChatHistory/ChatHistory.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const renderHistoryItem = (item: Readonly<ChatHistoryItem>, selected = false): TreeNode => {
  const label = item.current ? `${item.title} (current)` : item.title
  return element(
    VirtualDomElements.Button,
    [
      'ClaudeHistoryItem',
      ...(item.current ? ['ClaudeHistoryItemCurrent'] : []),
      ...(item.bookmarked ? ['ClaudeHistoryItemBookmarked'] : []),
      // The item that Enter resumes.
      ...(selected ? ['ClaudeHistoryItemSelected'] : []),
    ].join(' '),
    [span('ClaudeHistoryItemTitle', item.title), ...(item.time ? [span('ClaudeHistoryItemTime', item.time)] : [])],
    {
      ...(item.current && { ariaCurrent: 'true' }),
      name: `history:${item.id}`,
      onClick: 'handleClick',
      role: 'menuitem',
      title: label,
    },
  )
}
