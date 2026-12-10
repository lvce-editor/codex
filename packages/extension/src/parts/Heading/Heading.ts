import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const heading = (
  level: 1 | 2 | 3,
  className: string,
  value: string,
): TreeNode => {
  const types = {
    1: VirtualDomElements.H1,
    2: VirtualDomElements.H2,
    3: VirtualDomElements.H3,
  }
  return element(types[level], className, [textNode(value)])
}
