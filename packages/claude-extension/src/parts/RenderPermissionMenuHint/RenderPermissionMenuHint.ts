import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

const kbd = (value: string): TreeNode => element(VirtualDomElements.Kbd, 'ClaudeKey', [textNode(value)])

/**
The "Shift Tab to switch" hint in the header of the Mode menu. Like in the
Claude Code VS Code extension, the shortcut is shown as two key caps.
*/
export const renderPermissionMenuHint = (): TreeNode =>
  element(VirtualDomElements.Span, 'ClaudePermissionMenuHint', [kbd('Shift'), kbd('Tab'), span('ClaudePermissionMenuHintText', 'to switch')], {
    ariaLabel: 'Shift+Tab to switch',
  })
