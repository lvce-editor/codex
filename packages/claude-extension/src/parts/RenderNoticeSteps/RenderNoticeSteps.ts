import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
What the user can do about a notice, as a list.
*/
export const renderNoticeSteps = (
  className: string,
  steps: readonly string[] = [],
): TreeNode[] => {
  if (steps.length === 0) {
    return []
  }
  return [
    element(
      VirtualDomElements.Ul,
      className,
      steps.map((step) =>
        element(VirtualDomElements.Li, `${className}Item`, [textNode(step)]),
      ),
    ),
  ]
}
