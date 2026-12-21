// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ChatHistoryItem } from '../ChatHistory/ChatHistory.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

const getLabel = (item: Readonly<ChatHistoryItem>): string => {
  if (item.current) {
    return `${item.title} (current)`
  }
  if (item.running) {
    return `${item.title} (running)`
  }
  return item.title
}

// The title with the parts that the search text matches in their own span.
const renderTitle = (item: Readonly<ChatHistoryItem>): TreeNode => {
  if (!item.matches || item.matches.length === 0) {
    return span('ClaudeHistoryItemTitle', item.title)
  }
  const children: TreeNode[] = []
  let position = 0
  for (const { end, start } of item.matches) {
    if (start > position) {
      children.push(textNode(item.title.slice(position, start)))
    }
    children.push(span('ClaudeHistoryItemMatch', item.title.slice(start, end)))
    position = end
  }
  if (position < item.title.length) {
    children.push(textNode(item.title.slice(position)))
  }
  return element(VirtualDomElements.Span, 'ClaudeHistoryItemTitle', children)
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
      renderTitle(item),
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
