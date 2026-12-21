import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodeHighlighter, HighlightedLine } from '../src/parts/HighlightedCode/HighlightedCode.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { renderCodeBlock } from '../src/parts/RenderCodeBlock/RenderCodeBlock.ts'

const nodes = (lines: readonly string[]): readonly Readonly<Record<string, unknown>>[] => flatten(renderCodeBlock(lines))

const types = (lines: readonly string[]): readonly unknown[] =>
  nodes(lines)
    .map((node: Readonly<Record<string, unknown>>) => node.type)
    .filter((type) => type !== VirtualDomElements.Text)

const text = (lines: readonly string[]): string =>
  nodes(lines)
    .filter((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Text)
    .map((node: Readonly<Record<string, unknown>>) => node.text)
    .join('')

test('renders each line as a code line inside the code block', () => {
  expect(types(['const a = 1', 'const b = 2'])).toStrictEqual([
    VirtualDomElements.Pre,
    VirtualDomElements.Code,
    VirtualDomElements.Span,
    VirtualDomElements.Span,
  ])
  expect(nodes(['const a = 1'])[0]).toMatchObject({ className: 'ClaudeCodeBlock', type: VirtualDomElements.Pre })
})

test('the text of a block is exactly the source lines, without inserted newlines or markers', () => {
  const lines = ['$ npm test', '', 'a'.repeat(300)]
  expect(text(lines)).toBe(lines.join(''))
  expect(text(lines)).not.toContain('\n')
  expect(text(lines)).not.toContain('↪')
})

test('an empty block renders no lines', () => {
  expect(types([])).toStrictEqual([VirtualDomElements.Pre, VirtualDomElements.Code])
})

const classNames = (lines: readonly string[], language: string): readonly unknown[] =>
  flatten(renderCodeBlock(lines, language))
    .filter((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Span)
    .map((node: Readonly<Record<string, unknown>>) => node.className)

test('diff blocks mark added and removed lines and keep the text of each line', () => {
  const lines = ['+added', '-removed', '+++ b/file.ts', '--- a/file.ts', '@@ -1 +1 @@', ' context', '']
  expect(classNames(lines, 'diff')).toStrictEqual([
    'ClaudeCodeLine ClaudeCodeLineAdded',
    'ClaudeCodeLine ClaudeCodeLineRemoved',
    'ClaudeCodeLine',
    'ClaudeCodeLine',
    'ClaudeCodeLine',
    'ClaudeCodeLine',
    'ClaudeCodeLine',
  ])
  expect(text(lines)).toBe(lines.join(''))
})

test('other languages and blocks without a language do not mark lines', () => {
  const lines = ['-const a = 1', '+const a = 2']
  expect(classNames(lines, 'js')).toStrictEqual(['ClaudeCodeLine', 'ClaudeCodeLine'])
  expect(classNames(lines, '')).toStrictEqual(['ClaudeCodeLine', 'ClaudeCodeLine'])
})

interface RecordingHighlighter {
  readonly highlight: CodeHighlighter
  readonly requests: [string, readonly string[]][]
}

const highlighter = (highlighted: readonly HighlightedLine[] | undefined): RecordingHighlighter => {
  const requests: [string, readonly string[]][] = []
  return {
    highlight(language: string, lines: readonly string[]): readonly HighlightedLine[] | undefined {
      requests.push([language, lines])
      return highlighted
    },
    requests,
  }
}

const tokenSpans = (lines: readonly string[], language: string, codeHighlighter: CodeHighlighter): readonly unknown[] =>
  flatten(renderCodeBlock(lines, language, codeHighlighter))
    .filter((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Span && node.className !== 'ClaudeCodeLine')
    .map((node: Readonly<Record<string, unknown>>) => node.className)

test('highlighted lines get one span per token with the classes of the syntax highlighting', () => {
  const lines = ['const a = 1', '']
  const codeHighlighter = highlighter([
    [
      { className: 'Token Keyword', text: 'const' },
      { className: 'Token Whitespace', text: ' ' },
      { className: 'Token VariableName', text: 'a' },
      { className: 'Token Text', text: ' = 1' },
    ],
    [],
  ])
  expect(tokenSpans(lines, 'js', codeHighlighter.highlight)).toStrictEqual(['Token Keyword', 'Token Whitespace', 'Token VariableName', 'Token Text'])
  expect(codeHighlighter.requests).toStrictEqual([['js', lines]])
  const rendered = flatten(renderCodeBlock(lines, 'js', codeHighlighter.highlight))
  const lineNodes = rendered.filter((node: Readonly<Record<string, unknown>>) => node.className === 'ClaudeCodeLine')
  expect(lineNodes).toHaveLength(2)
  const texts = rendered
    .filter((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Text)
    .map((node: Readonly<Record<string, unknown>>) => node.text)
  expect(texts.join('')).toBe(lines.join(''))
})

test('blocks stay plain while the tokens are not known', () => {
  const codeHighlighter = highlighter(undefined)
  expect(tokenSpans(['const a = 1'], 'js', codeHighlighter.highlight)).toStrictEqual([])
  expect(classNames(['const a = 1'], 'js')).toStrictEqual(['ClaudeCodeLine'])
})

test('diff blocks keep their added and removed lines instead of being highlighted', () => {
  const codeHighlighter = highlighter([[{ className: 'Token Keyword', text: '+a' }]])
  expect(tokenSpans(['+a'], 'diff', codeHighlighter.highlight)).toStrictEqual(['ClaudeCodeLine ClaudeCodeLineAdded'])
  expect(codeHighlighter.requests).toStrictEqual([])
})
