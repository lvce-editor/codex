import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ChatHistoryItem } from '../ChatHistory/ChatHistory.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

/**
The click name prefix of the sessions listed on the empty state, followed by
the id of the chat or saved session.
*/
export const recentSessionNamePrefix = 'recentSession:'

export const renderRecentSession = (item: Readonly<ChatHistoryItem>): TreeNode =>
  element(
    VirtualDomElements.Button,
    'ClaudeRecentSession',
    [span('ClaudeRecentSessionTitle', item.title), ...(item.time ? [span('ClaudeRecentSessionTime', item.time)] : [])],
    {
      name: `${recentSessionNamePrefix}${item.id}`,
      onClick: 'handleClick',
      title: item.time ? `${item.title} (${item.time})` : item.title,
    },
  )
