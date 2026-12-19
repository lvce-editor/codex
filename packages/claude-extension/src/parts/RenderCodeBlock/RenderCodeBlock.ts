import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { type DiffLineType, getDiffLineType } from '../GetDiffLineType/GetDiffLineType.ts'
import { textNode } from '../TextNode/TextNode.ts'

// Each source line is its own block, so that a wrapped row can be indented
// under the first row (.ClaudeCodeLine). The lines are not separated by text
// nodes or markers, so the text of the block is still exactly the source.
const renderCodeLine = (line: string): TreeNode => element(VirtualDomElements.Span, 'ClaudeCodeLine', [textNode(line)])

// In a diff block, added and removed lines get a background, like the Claude
// Code VS Code extension. Other languages keep plain lines.
const diffClassNames: Readonly<Record<DiffLineType, string>> = {
  added: 'ClaudeCodeLine ClaudeCodeLineAdded',
  context: 'ClaudeCodeLine',
  header: 'ClaudeCodeLine',
  removed: 'ClaudeCodeLine ClaudeCodeLineRemoved',
}

const renderDiffLine = (line: string): TreeNode => element(VirtualDomElements.Span, diffClassNames[getDiffLineType(line)], [textNode(line)])

export const renderCodeBlock = (lines: readonly string[], language = ''): TreeNode => {
  const renderLine = language.toLowerCase() === 'diff' ? renderDiffLine : renderCodeLine
  const code = element(VirtualDomElements.Code, '', lines.map(renderLine))
  return element(VirtualDomElements.Pre, 'ClaudeCodeBlock', [code])
}
