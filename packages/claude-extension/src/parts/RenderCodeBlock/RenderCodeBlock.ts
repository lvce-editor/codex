import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const renderCodeBlock = (lines: readonly string[]): TreeNode => {
  const text = textNode(lines.join('\n'))
  const code = element(VirtualDomElements.Code, '', [text])
  return element(VirtualDomElements.Pre, 'ClaudeCodeBlock', [code])
}
