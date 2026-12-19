import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The Try again button under a failed turn. It is disabled while Claude works,
because a retry would start a second run.
*/
export const renderRetryButton = (entryId: string, busy: boolean): TreeNode =>
  element(VirtualDomElements.Button, 'ClaudeRetryButton', [textNode('Try again')], {
    name: `retryEntry:${entryId}`,
    onClick: 'handleClick',
    title: 'Try again',
    // Only disabled buttons get the attributes, like iconButton.
    ...(busy && { ariaDisabled: true, disabled: true }),
  })
