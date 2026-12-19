import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { renderMarkdown } from '../src/parts/RenderMarkdown/RenderMarkdown.ts'

const nodes = (markdown: string): readonly Readonly<Record<string, unknown>>[] =>
  renderMarkdown(markdown).flatMap((node: Readonly<TreeNode>) => flatten(node))

const types = (markdown: string): readonly unknown[] =>
  nodes(markdown)
    .map((node: Readonly<Record<string, unknown>>) => node.type)
    .filter((type) => type !== VirtualDomElements.Text)

const texts = (markdown: string): readonly unknown[] =>
  nodes(markdown)
    .filter((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Text)
    .map((node: Readonly<Record<string, unknown>>) => node.text)

test('renders paragraphs with inline code and bold text', () => {
  expect(types('Use `npm test` and **then** commit.')).toEqual([VirtualDomElements.P, VirtualDomElements.Code, VirtualDomElements.Strong])
  expect(texts('Use `npm test` and **then** commit.')).toEqual(['Use ', 'npm test', ' and ', 'then', ' commit.'])
})

test('renders headings, lists and code blocks', () => {
  const markdown = ['## Plan', '- first', '- second', '', '1. one', '2. two', '```ts', 'const a = 1', '```', 'Done'].join('\n')

  expect(types(markdown)).toEqual([
    VirtualDomElements.H3,
    VirtualDomElements.Ul,
    VirtualDomElements.Li,
    VirtualDomElements.Li,
    VirtualDomElements.Ol,
    VirtualDomElements.Li,
    VirtualDomElements.Li,
    VirtualDomElements.Pre,
    VirtualDomElements.Code,
    VirtualDomElements.Span,
    VirtualDomElements.P,
  ])
  expect(texts(markdown)).toContain('const a = 1')
})

test('renders an unclosed code block while streaming', () => {
  expect(types('```\npartial')).toEqual([VirtualDomElements.Pre, VirtualDomElements.Code, VirtualDomElements.Span])
})

test('passes the fence language to diff blocks only', () => {
  const diff = ['```diff', '+added', '-removed', '```'].join('\n')
  expect(nodes(diff).filter((node: Readonly<Record<string, unknown>>) => node.className === 'ClaudeCodeLine ClaudeCodeLineAdded')).toHaveLength(1)
  expect(nodes(diff).filter((node: Readonly<Record<string, unknown>>) => node.className === 'ClaudeCodeLine ClaudeCodeLineRemoved')).toHaveLength(1)

  const js = ['```js', '-const a = 1', '+const a = 2', '```'].join('\n')
  expect(nodes(js).filter((node: Readonly<Record<string, unknown>>) => String(node.className).includes('ClaudeCodeLineAdded'))).toHaveLength(0)
  expect(nodes(js).filter((node: Readonly<Record<string, unknown>>) => String(node.className).includes('ClaudeCodeLineRemoved'))).toHaveLength(0)
  expect(texts(js)).toContain('-const a = 1')
})

test('a tilde fence opens a diff block', () => {
  const markdown = ['~~~diff', '-old line', '+new line', '~~~'].join('\n')
  expect(nodes(markdown).map((node: Readonly<Record<string, unknown>>) => node.className)).toContain('ClaudeCodeLine ClaudeCodeLineRemoved')
  expect(nodes(markdown).map((node: Readonly<Record<string, unknown>>) => node.className)).toContain('ClaudeCodeLine ClaudeCodeLineAdded')
})

const classNames = (markdown: string): readonly unknown[] =>
  nodes(markdown)
    .map((node: Readonly<Record<string, unknown>>) => node.className)
    .filter((className) => className !== undefined && className !== '')

test('renders an image as an alt-text chip without an img element', () => {
  const markdown = '![diagram](https://x/y.png)'
  expect(types(markdown)).not.toContain(VirtualDomElements.Img)
  expect(types(markdown)).toContain(VirtualDomElements.Span)
  expect(texts(markdown)).toEqual(['diagram'])
  expect(classNames(markdown)).toContain('ClaudeMarkdownImageChip')
  expect(nodes(markdown).find((node: Readonly<Record<string, unknown>>) => node.className === 'ClaudeMarkdownImageChip')?.title).toBe(
    'https://x/y.png',
  )
})

test('uses the file name from the URL when the image has no alt text', () => {
  expect(texts('![](https://example.com/a/image.png?size=2#top)')).toEqual(['image.png'])
  expect(texts('![  ](https://example.com/logo.svg)')).toEqual(['logo.svg'])
})

test('keeps image syntax inside inline code raw', () => {
  expect(texts('`![x](https://x/y.png)`')).toEqual(['![x](https://x/y.png)'])
  expect(classNames('`![x](https://x/y.png)`')).not.toContain('ClaudeMarkdownImageChip')
})

test('leaves an unterminated image as plain text', () => {
  expect(texts('![alt](https://x/y.png')).toEqual(['![alt](https://x/y.png'])
  expect(texts('![alt] (https://x/y.png)')).toEqual(['![alt] (https://x/y.png)'])
})

test('renders a footnote reference and a footnotes section', () => {
  const markdown = ['Text with a note[^1].', '', '[^1]: The footnote.'].join('\n')
  expect(texts(markdown)).toContain('1')
  expect(texts(markdown)).not.toContain('[^1]: The footnote.')
  expect(classNames(markdown)).toContain('ClaudeFootnoteRef')
  expect(types(markdown)).toContain(VirtualDomElements.Section)
  expect(types(markdown)).toContain(VirtualDomElements.Ol)
  expect(texts(markdown)).toContain('The footnote.')
})

test('renders the definition line only once, in the footnotes section', () => {
  const markdown = ['Reply[^1]', '[^1]: note'].join('\n')
  const paragraphs = types(markdown).filter((type) => type === VirtualDomElements.P)
  expect(paragraphs).toHaveLength(1)
  expect(texts(markdown)).toEqual(['Reply', '1', 'Footnotes', 'note'])
})

test('keeps a reference without a definition as plain text and adds no footnotes section', () => {
  const markdown = 'Missing[^2] reference.'
  expect(texts(markdown)).toEqual(['Missing[^2] reference.'])
  expect(types(markdown)).not.toContain(VirtualDomElements.Section)
})

test('ignores footnote definitions inside a code fence', () => {
  const markdown = ['```md', '[^1]: not a footnote', '```', 'Ref[^1]'].join('\n')
  expect(texts(markdown)).toContain('[^1]: not a footnote')
  expect(texts(markdown)).toContain('Ref[^1]')
  expect(types(markdown)).not.toContain(VirtualDomElements.Section)
})

test('keeps footnote syntax inside inline code raw', () => {
  const markdown = ['Use `[^1]` here.', '[^1]: note'].join('\n')
  expect(texts(markdown)).toContain('[^1]')
  expect(classNames(markdown)).not.toContain('ClaudeFootnoteRef')
})

test('numbers footnotes by definition order', () => {
  const markdown = ['First[^b] then[^a].', '[^a]: alpha', '[^b]: beta'].join('\n')
  expect(texts(markdown)).toEqual(['First', '2', ' then', '1', '.', 'Footnotes', 'alpha', 'beta'])
})

test('fenced code blocks, also an unclosed one while streaming, are highlighted by their fence language', () => {
  const requests: [string, readonly string[]][] = []
  const highlighter = (language: string, lines: readonly string[]): readonly (readonly { className: string; text: string }[])[] => {
    requests.push([language, lines])
    return lines.map((line) => [{ className: 'Token Keyword', text: line }])
  }
  const rendered = renderMarkdown(['```JS', 'const a = 1', '```', '```py', 'print(1)'].join('\n'), highlighter).flatMap((node: Readonly<TreeNode>) =>
    flatten(node),
  )
  expect(requests).toEqual([
    ['js', ['const a = 1']],
    ['py', ['print(1)']],
  ])
  expect(rendered.filter((node: Readonly<Record<string, unknown>>) => node.className === 'Token Keyword')).toHaveLength(2)
})
