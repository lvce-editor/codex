import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { type CodeHighlighter, noHighlighter } from '../HighlightedCode/HighlightedCode.ts'
import { MarkdownRenderer, getFootnoteDefinitions } from '../Markdown/Markdown.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'

export const renderMarkdown = (markdown: string, highlighter: CodeHighlighter = noHighlighter): readonly TreeNode[] => {
  const lines = markdown.split('\n')
  // Definitions are collected first so that references can be rendered before them.
  const renderer = new MarkdownRenderer(getFootnoteDefinitions(lines), highlighter)
  for (const line of lines) {
    renderer.addLine(line)
  }
  const nodes = renderer.finish()
  return nodes.length > 0 ? nodes : [paragraph('ClaudeMarkdownParagraph', '')]
}
