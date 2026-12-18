import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

const kbd = (value: string): TreeNode => element(VirtualDomElements.Kbd, 'ClaudeKey', [textNode(value)])

/**
The "⇧ + tab to switch" hint in the header of the Mode menu.
*/
export const renderPermissionMenuHint = (): TreeNode =>
  element(VirtualDomElements.Span, 'ClaudePermissionMenuHint', [kbd('⇧'), textNode(' + '), kbd('tab'), textNode(' to switch')], {
    ariaLabel: 'Shift+Tab to switch',
  })
