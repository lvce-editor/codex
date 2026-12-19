import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'

export const strongNode = (children: readonly TreeNode[]): TreeNode => {
  return element(VirtualDomElements.Strong, '', children)
}
