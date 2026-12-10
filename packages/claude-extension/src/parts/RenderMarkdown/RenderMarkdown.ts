import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { MarkdownRenderer } from '../Markdown/Markdown.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'

export const renderMarkdown = (markdown: string): readonly TreeNode[] => {
  const renderer = new MarkdownRenderer()
  for (const line of markdown.split('\n')) {
    renderer.addLine(line)
  }
  const nodes = renderer.finish()
  return nodes.length > 0 ? nodes : [paragraph('ClaudeMarkdownParagraph', '')]
}
