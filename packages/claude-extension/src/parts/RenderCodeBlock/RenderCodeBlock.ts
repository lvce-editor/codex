import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

// Each source line is its own block, so that a wrapped row can be indented
// under the first row (.ClaudeCodeLine). The lines are not separated by text
// nodes or markers, so the text of the block is still exactly the source.
const renderCodeLine = (line: string): TreeNode => element(VirtualDomElements.Span, 'ClaudeCodeLine', [textNode(line)])

export const renderCodeBlock = (lines: readonly string[]): TreeNode => {
  const code = element(VirtualDomElements.Code, '', lines.map(renderCodeLine))
  return element(VirtualDomElements.Pre, 'ClaudeCodeBlock', [code])
}
