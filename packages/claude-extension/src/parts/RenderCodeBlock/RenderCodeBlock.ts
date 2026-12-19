import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getCodeBlockLabel } from '../GetCodeBlockLabel/GetCodeBlockLabel.ts'
import { type DiffLineType, getDiffLineType } from '../GetDiffLineType/GetDiffLineType.ts'
import { type CodeHighlighter, type HighlightedLine, noHighlighter } from '../HighlightedCode/HighlightedCode.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

// Each source line is its own block, so that a wrapped row can be indented
// under the first row (.ClaudeCodeLine). The lines are not separated by text
// nodes or markers, so the text of the block is still exactly the source.
const renderCodeLine = (line: string): TreeNode => element(VirtualDomElements.Span, 'ClaudeCodeLine', [textNode(line)])

// A highlighted line has one span per token with the class names of the
// editor's syntax highlighting, so that the color theme colors it.
const renderHighlightedLine = (line: string, tokens: HighlightedLine | undefined): TreeNode => {
  if (!tokens || tokens.length === 0) {
    return renderCodeLine(line)
  }
  const children = tokens.map((token) => element(VirtualDomElements.Span, token.className, [textNode(token.text)]))
  return element(VirtualDomElements.Span, 'ClaudeCodeLine', children)
}

// In a diff block, added and removed lines get a background, like the Claude
// Code VS Code extension.
const diffClassNames: Readonly<Record<DiffLineType, string>> = {
  added: 'ClaudeCodeLine ClaudeCodeLineAdded',
  context: 'ClaudeCodeLine',
  header: 'ClaudeCodeLine',
  removed: 'ClaudeCodeLine ClaudeCodeLineRemoved',
}

const renderDiffLine = (line: string): TreeNode => element(VirtualDomElements.Span, diffClassNames[getDiffLineType(line)], [textNode(line)])

const renderLines = (lines: readonly string[], language: string, highlighter: CodeHighlighter): readonly TreeNode[] => {
  if (language.toLowerCase() === 'diff') {
    return lines.map(renderDiffLine)
  }
  // Other languages are highlighted by the fence language once the tokens are
  // known, like in the Claude Code VS Code extension.
  const highlighted = highlighter(language.toLowerCase(), lines)
  if (!highlighted) {
    return lines.map(renderCodeLine)
  }
  return lines.map((line, index) => renderHighlightedLine(line, highlighted[index]))
}

export const codeBlockCopyLabel = 'Copy code'

// The header row of a code block in a response: the language, if the fence
// has one, and a button that copies the code.
const renderCodeBlockHeader = (language: string, copyName: string): TreeNode => {
  const label = getCodeBlockLabel(language)
  return div('ClaudeCodeBlockHeader', [
    ...(label ? [span('ClaudeCodeBlockLanguage', label)] : []),
    element(VirtualDomElements.Button, 'ClaudeResponseAction ClaudeCodeBlockCopyButton', [span('ClaudeVisuallyHidden', codeBlockCopyLabel)], {
      ariaLabel: codeBlockCopyLabel,
      name: copyName,
      onClick: 'handleClick',
      title: codeBlockCopyLabel,
    }),
  ])
}

/**
A code block. A block in a response is passed its copy button name and gets a
header row with its language and a copy button. Other blocks, such as a plan,
render only the code.
*/
export const renderCodeBlock = (
  lines: readonly string[],
  language = '',
  highlighter: CodeHighlighter = noHighlighter,
  copyName: string | undefined = undefined,
): TreeNode => {
  const code = element(VirtualDomElements.Code, '', renderLines(lines, language, highlighter))
  const pre = element(VirtualDomElements.Pre, 'ClaudeCodeBlock', [code])
  if (copyName === undefined) {
    return pre
  }
  return div('ClaudeCodeBlockFrame', [renderCodeBlockHeader(language, copyName), pre])
}
