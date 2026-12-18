import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'

/**
The icon of a mode, drawn by the stylesheet, like the icons of the Mode menu
of the Claude Code VS Code extension.
*/
export const renderPermissionIcon = (id: string): TreeNode =>
  element(VirtualDomElements.Span, `ClaudePermissionIcon ClaudePermissionIcon-${id}`, [], { ariaHidden: true })
