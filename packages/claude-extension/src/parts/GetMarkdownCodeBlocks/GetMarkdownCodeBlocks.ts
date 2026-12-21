import { createMarkdownCodeBlockList } from '../CreateMarkdownCodeBlockList/CreateMarkdownCodeBlockList.ts'
import { noHighlighter } from '../HighlightedCode/HighlightedCode.ts'
import { MarkdownRenderer, createFootnotes, getFootnoteDefinitions, type MarkdownCodeBlock } from '../Markdown/Markdown.ts'

/**
The fenced code blocks of a Markdown text, in the order the renderer finds
them. The index of a block here is the index of its copy button, because both
use the same renderer.
*/
export const getMarkdownCodeBlocks = (markdown: string): readonly MarkdownCodeBlock[] => {
  const lines = markdown.split('\n')
  const { blocks, list } = createMarkdownCodeBlockList(undefined)
  const renderer = new MarkdownRenderer(createFootnotes(getFootnoteDefinitions(lines)), noHighlighter, list)
  for (const line of lines) {
    renderer.addLine(line)
  }
  renderer.finish()
  return blocks
}
