import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

// Like the Claude Code VS Code extension, a dot and Agents show in the composer
// footer while subagents work in the background. The dot is drawn by the
// stylesheet, so the text is only the word.
export const renderAgentsPill = (count: number): TreeNode =>
  element(VirtualDomElements.Span, 'ClaudeAgentsPill', [textNode('Agents')], {
    title: count === 1 ? '1 background agent is running' : `${count} background agents are running`,
  })
