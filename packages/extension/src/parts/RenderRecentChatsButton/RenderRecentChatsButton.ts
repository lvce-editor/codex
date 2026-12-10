/* eslint-disable unicorn/max-nested-calls */

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { getInProgressAnnouncement } from '../GetInProgressAnnouncement/GetInProgressAnnouncement.ts'
import { getInProgressCount } from '../GetInProgressCount/GetInProgressCount.ts'
import { getRecentChatsTriggerLabel } from '../GetRecentChatsTriggerLabel/GetRecentChatsTriggerLabel.ts'
import { isRecentChatsOpen } from '../IsRecentChatsOpen/IsRecentChatsOpen.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The history button in the header, like the "Chat history" button of the Codex
VS Code extension. While chats are in progress it shows a progress indicator
instead of the history icon.
*/
export const renderRecentChatsButton = (
  state: Readonly<CodexViewState>,
): TreeNode => {
  const count = getInProgressCount(state)
  const open = isRecentChatsOpen(state)
  const className = [
    'CodexIconButton',
    'CodexRecentChatsButton',
    ...(count > 0 ? ['CodexRecentChatsButtonBusy'] : []),
    ...(open ? ['CodexIconButtonActive'] : []),
  ].join(' ')
  return element(
    VirtualDomElements.Button,
    className,
    [
      element(
        VirtualDomElements.Span,
        'CodexVisuallyHidden',
        [textNode(getInProgressAnnouncement(count))],
        { ariaAtomic: 'true', ariaLive: 'polite' },
      ),
    ],
    {
      ariaExpanded: open,
      ariaHasPopup: 'dialog',
      ariaLabel: getRecentChatsTriggerLabel(count),
      name: 'toggleRecentChats',
      onClick: 'handleClick',
      title: 'Chat history',
    },
  )
}
