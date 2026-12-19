import type { CodeBlockCopyName, MarkdownCodeBlock, MarkdownCodeBlockList } from '../Markdown/Markdown.ts'

/**
A new list of code blocks for one Markdown text. The blocks are kept in the
returned array, in the order they are added.
*/
export const createMarkdownCodeBlockList = (
  copyName: CodeBlockCopyName | undefined,
): { readonly blocks: readonly MarkdownCodeBlock[]; readonly list: MarkdownCodeBlockList } => {
  const blocks: MarkdownCodeBlock[] = []
  const list: MarkdownCodeBlockList = {
    add(block) {
      blocks.push({ language: block.language, lines: block.lines })
      return blocks.length - 1
    },
    copyName,
  }
  return { blocks, list }
}
