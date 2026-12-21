import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { createMarkdownCodeBlockList } from '../CreateMarkdownCodeBlockList/CreateMarkdownCodeBlockList.ts'
import { type CodeHighlighter, noHighlighter } from '../HighlightedCode/HighlightedCode.ts'
import { type CodeBlockCopyName, MarkdownRenderer, createFootnotes, getFootnoteDefinitions } from '../Markdown/Markdown.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'

// The copy names are given for the code blocks of a response. A plan or any
// other text without them renders its code blocks without a header. The
// footnote id prefix links the footnote references of a response to their
// notes and back, see getFootnoteIdPrefix; without it, they are plain numbers.
export const renderMarkdown = (
  markdown: string,
  highlighter: CodeHighlighter = noHighlighter,
  copyName: CodeBlockCopyName | undefined = undefined,
  footnoteIdPrefix = '',
): readonly TreeNode[] => {
  const lines = markdown.split('\n')
  // Definitions are collected first so that references can be rendered before them.
  const { list } = createMarkdownCodeBlockList(copyName)
  const renderer = new MarkdownRenderer(createFootnotes(getFootnoteDefinitions(lines), footnoteIdPrefix), highlighter, list)
  for (const line of lines) {
    renderer.addLine(line)
  }
  const nodes = renderer.finish()
  return nodes.length > 0 ? nodes : [paragraph('ClaudeMarkdownParagraph', '')]
}
