import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const codeNode = (value: string): TreeNode => {
  const text = textNode(value)
  return element(VirtualDomElements.Code, 'ClaudeInlineCode', [text])
}
