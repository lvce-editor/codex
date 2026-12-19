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

const findLink = (markdown: string): Readonly<Record<string, unknown>> | undefined =>
  nodes(markdown).find((node: Readonly<Record<string, unknown>>) => node.className === 'ClaudeMarkdownLink')

test('renders a markdown link as a clickable element with its label', () => {
  const markdown = 'Read [the docs](https://example.com/docs) first.'
  expect(texts(markdown)).toEqual(['Read ', 'the docs', ' first.'])
  expect(findLink(markdown)).toMatchObject({
    name: 'link:https://example.com/docs',
    onClick: 'handleClick',
    title: 'https://example.com/docs',
    type: VirtualDomElements.Span,
  })
})

test('renders a bare https URL as a link without the sentence punctuation', () => {
  const markdown = 'See https://example.com/a.'
  expect(texts(markdown)).toEqual(['See ', 'https://example.com/a', '.'])
  expect(findLink(markdown)).toMatchObject({ name: 'link:https://example.com/a' })
})

test('keeps a closing parenthesis that belongs to the URL', () => {
  expect(texts('[wiki](https://en.wikipedia.org/wiki/Foo_(bar))')).toEqual(['wiki'])
  expect(findLink('[wiki](https://en.wikipedia.org/wiki/Foo_(bar))')).toMatchObject({
    name: 'link:https://en.wikipedia.org/wiki/Foo_(bar)',
  })
  expect(texts('(see https://x.y/a_(b))')).toEqual(['(see ', 'https://x.y/a_(b)', ')'])
})

test('renders links with other schemes as plain text, never as clickable links', () => {
  expect(texts('[x](javascript:alert(1))')).toEqual(['x'])
  expect(classNames('[x](javascript:alert(1))')).not.toContain('ClaudeMarkdownLink')
  expect(texts('[file](file:///etc/passwd)')).toEqual(['file'])
  expect(classNames('[file](file:///etc/passwd)')).not.toContain('ClaudeMarkdownLink')
})

test('keeps links inside inline code raw', () => {
  expect(texts('Use `[a](https://a.b)` here.')).toEqual(['Use ', '[a](https://a.b)', ' here.'])
  expect(texts('Run `curl https://a.b`')).toEqual(['Run ', 'curl https://a.b'])
  expect(classNames('`https://a.b`')).not.toContain('ClaudeMarkdownLink')
})

test('does not throw on unbalanced link syntax and keeps it as text', () => {
  expect(texts('[text](https://a.b/c_(d')).toEqual(['[text](https://a.b/c_(d'])
  expect(texts('[x](https://a.b')).toEqual(['[x](https://a.b'])
  expect(texts('[x](')).toEqual(['[x]('])
  expect(classNames('[text](https://a.b/c_(d')).not.toContain('ClaudeMarkdownLink')
})

test('keeps a link without a label or URL as plain text', () => {
  expect(texts('[x]()')).toEqual(['[x]()'])
  expect(texts('[](https://a.b)')).toEqual(['[](https://a.b)'])
  expect(classNames('[](https://a.b)')).not.toContain('ClaudeMarkdownLink')
})

test('links several URLs in a list item', () => {
  const markdown = '- [a](https://a.b) and [b](https://b.c)'
  expect(types(markdown)).toContain(VirtualDomElements.Li)
  expect(texts(markdown)).toEqual(['a', ' and ', 'b'])
  expect(classNames(markdown).filter((className) => className === 'ClaudeMarkdownLink')).toHaveLength(2)
})

test('does not start an autolink inside a word', () => {
  expect(classNames('xhttps://a.b')).not.toContain('ClaudeMarkdownLink')
  expect(texts('xhttps://a.b')).toEqual(['xhttps://a.b'])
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

test('renders inline code inside bold text without backticks', () => {
  expect(types('**`a.ts`**')).toEqual([VirtualDomElements.P, VirtualDomElements.Strong, VirtualDomElements.Code])
  expect(texts('**`a.ts`**')).toEqual(['a.ts'])
})

test('renders inline code inside a heading', () => {
  expect(types('## Using `add`')).toEqual([VirtualDomElements.H3, VirtualDomElements.Code])
  expect(texts('## Using `add`')).toEqual(['Using ', 'add'])
})

test('keeps an unclosed backtick as text and still renders bold after it', () => {
  expect(types('a ` b **c**')).toEqual([VirtualDomElements.P, VirtualDomElements.Strong])
  expect(texts('a ` b **c**')).toEqual(['a ` b ', 'c'])
})

test('renders code and plain text in the same bold span', () => {
  expect(types('**x `y` z**')).toEqual([VirtualDomElements.P, VirtualDomElements.Strong, VirtualDomElements.Code])
  expect(texts('**x `y` z**')).toEqual(['x ', 'y', ' z'])
})

test('a closing ** inside inline code does not end bold text', () => {
  // Code wins: the backtick span swallows the `**`, so no bold span closes.
  expect(types('**a `b** c`')).toEqual([VirtualDomElements.P, VirtualDomElements.Code])
  expect(texts('**a `b** c`')).toEqual(['**a ', 'b** c'])
})
