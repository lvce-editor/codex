import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const paragraph = (className: string, value: string): TreeNode =>
  element(VirtualDomElements.P, className, [textNode(value)])
