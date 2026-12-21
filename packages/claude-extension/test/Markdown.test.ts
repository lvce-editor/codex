import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { noHighlighter } from '../src/parts/HighlightedCode/HighlightedCode.ts'
import { getHeadingClassName, getTableAlignments, splitTableRow } from '../src/parts/Markdown/Markdown.ts'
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

const linkedNodes = (markdown: string): readonly Readonly<Record<string, unknown>>[] =>
  renderMarkdown(markdown, undefined, undefined, 'ClaudeFootnote-run-1-0').flatMap((node: Readonly<TreeNode>) => flatten(node))

const withClass = (markdown: string, className: string): readonly Readonly<Record<string, unknown>>[] =>
  linkedNodes(markdown).filter((node: Readonly<Record<string, unknown>>) => String(node.className).split(' ').includes(className))

test('links a footnote reference to its note and the note back to the reference', () => {
  const markdown = ['Text with a note[^1].', '', '[^1]: The footnote.'].join('\n')
  const [reference] = withClass(markdown, 'ClaudeFootnoteRef')
  expect(reference).toMatchObject({
    className: 'ClaudeFootnoteRef ClaudeFootnoteLink',
    id: 'ClaudeFootnote-run-1-0-ref-1',
    name: 'footnote:ClaudeFootnote-run-1-0-note-1',
    onClick: 'handleClick',
    tabIndex: -1,
  })
  const note = linkedNodes(markdown).find((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Li)
  expect(note).toMatchObject({ id: 'ClaudeFootnote-run-1-0-note-1', tabIndex: -1 })
  const [backLink] = withClass(markdown, 'ClaudeFootnoteBackLink')
  expect(backLink).toMatchObject({
    ariaLabel: 'Back to reference 1',
    name: 'footnote:ClaudeFootnote-run-1-0-ref-1',
    onClick: 'handleClick',
  })
  const textNodes = linkedNodes(markdown).filter((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Text)
  expect(textNodes.map((node: Readonly<Record<string, unknown>>) => node.text)).toEqual([
    'Text with a note',
    '1',
    '.',
    'Footnotes',
    'The footnote.',
    '↩',
  ])
})

test('gives only the first reference to a note an id, so the back-link goes there', () => {
  const markdown = ['One[^1] and two[^1].', '[^1]: note'].join('\n')
  const references = withClass(markdown, 'ClaudeFootnoteRef')
  expect(references).toHaveLength(2)
  expect(references[0].id).toBe('ClaudeFootnote-run-1-0-ref-1')
  expect(references[1].id).toBeUndefined()
  expect(references[1].name).toBe('footnote:ClaudeFootnote-run-1-0-note-1')
  expect(withClass(markdown, 'ClaudeFootnoteBackLink')).toHaveLength(1)
})

test('gives a note without a reference no back-link', () => {
  const markdown = ['Only the second[^b].', '[^a]: alpha', '[^b]: beta'].join('\n')
  const backLinks = withClass(markdown, 'ClaudeFootnoteBackLink')
  expect(backLinks).toHaveLength(1)
  expect(backLinks[0].name).toBe('footnote:ClaudeFootnote-run-1-0-ref-2')
})

test('keeps a linked reference without a definition as plain text', () => {
  const markdown = ['Defined[^1] and missing[^2].', '[^1]: note'].join('\n')
  const references = withClass(markdown, 'ClaudeFootnoteRef')
  expect(references).toHaveLength(1)
  const textNodes = linkedNodes(markdown).filter((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Text)
  expect(textNodes.map((node: Readonly<Record<string, unknown>>) => node.text)).toContain(' and missing[^2].')
})

test('links a reference inside a quote and a list item to the same note', () => {
  const markdown = ['> Quoted[^1]', '', '- Item[^1]', '', '[^1]: note'].join('\n')
  const references = withClass(markdown, 'ClaudeFootnoteRef')
  expect(references.map((node: Readonly<Record<string, unknown>>) => node.id)).toEqual(['ClaudeFootnote-run-1-0-ref-1', undefined])
})

test('renders footnotes without links when there is no id prefix, such as in a plan', () => {
  const markdown = ['Text[^1].', '[^1]: note'].join('\n')
  const reference = nodes(markdown).find((node: Readonly<Record<string, unknown>>) => node.className === 'ClaudeFootnoteRef')
  expect(reference).toEqual({ childCount: 1, className: 'ClaudeFootnoteRef', type: VirtualDomElements.Span })
  expect(classNames(markdown)).not.toContain('ClaudeFootnoteBackLink')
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
  expect(texts('[mail](mailto:a@b.c)')).toEqual(['mail'])
  expect(classNames('[mail](mailto:a@b.c)')).toEqual(['ClaudeMarkdownParagraph'])
})

const findFileLink = (markdown: string): Readonly<Record<string, unknown>> | undefined =>
  nodes(markdown).find((node: Readonly<Record<string, unknown>>) => String(node.className).includes('ClaudeMarkdownFileLink'))

test('renders a link to a relative file as a file link that opens in the editor', () => {
  expect(texts('The function lives in [math.js](math.js#L1).')).toEqual(['The function lives in ', 'math.js', '.'])
  expect(findFileLink('The function lives in [math.js](math.js#L1).')).toMatchObject({
    className: 'ClaudeMarkdownLink ClaudeMarkdownFileLink',
    name: 'fileLink:math.js#L1',
    onClick: 'handleClick',
    title: 'math.js#L1',
    type: VirtualDomElements.Span,
  })
})

test('renders links to absolute files and file uris as file links', () => {
  expect(findFileLink('[a](/home/a/src/a.ts:3)')).toMatchObject({ name: 'fileLink:/home/a/src/a.ts:3' })
  // A file outside of the workspace folder shows a notice when it is clicked.
  expect(findFileLink('[file](file:///etc/passwd)')).toMatchObject({ name: 'fileLink:file:///etc/passwd' })
})

test('keeps a link to an anchor within the page as text', () => {
  expect(texts('[usage](#usage)')).toEqual(['usage'])
  expect(findFileLink('[usage](#usage)')).toBeUndefined()
})

test('renders a file reference in inline code as clickable code', () => {
  const markdown = 'See `src/a.ts:12:5` for the fix.'
  expect(texts(markdown)).toEqual(['See ', 'src/a.ts:12:5', ' for the fix.'])
  expect(findFileLink(markdown)).toMatchObject({
    className: 'ClaudeInlineCode ClaudeMarkdownFileLink',
    name: 'fileLink:src/a.ts:12:5',
    onClick: 'handleClick',
    type: VirtualDomElements.Code,
  })
})

test('keeps inline code that is not a file reference as plain code', () => {
  expect(findFileLink('Call `console.log` or `add(1, 2)`.')).toBeUndefined()
  expect(classNames('Call `console.log`.')).toContain('ClaudeInlineCode')
})

test('keeps a file reference inside a fenced code block as code', () => {
  expect(findFileLink('```\nsrc/a.ts:12\n```')).toBeUndefined()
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

test('renders task list items as read-only checkboxes without bullets', () => {
  const markdown = ['- [x] done', '- [ ] open', '- [X] also done', '- plain'].join('\n')
  expect(texts(markdown)).toEqual(['✓', 'done', 'open', '✓', 'also done', 'plain'])
  expect(classNames(markdown)).toContain('ClaudeMarkdownTaskCheckbox ClaudeMarkdownTaskCheckboxChecked')
  expect(classNames(markdown)).toContain('ClaudeMarkdownTaskCheckbox')
  expect(classNames(markdown).filter((className) => className === 'ClaudeMarkdownTaskItem')).toHaveLength(3)
  expect(nodes(markdown).filter((node: Readonly<Record<string, unknown>>) => node.role === 'checkbox')).toHaveLength(3)
  expect(types(markdown)).toEqual([
    VirtualDomElements.Ul,
    VirtualDomElements.Li,
    VirtualDomElements.Span,
    VirtualDomElements.Li,
    VirtualDomElements.Span,
    VirtualDomElements.Li,
    VirtualDomElements.Span,
    VirtualDomElements.Li,
  ])
})

test('keeps a task list and a plain item in one list', () => {
  const markdown = ['- [ ] open', '- plain'].join('\n')
  expect(types(markdown).filter((type) => type === VirtualDomElements.Ul)).toHaveLength(1)
})

test('renders numbered task items', () => {
  expect(classNames('1. [ ] step')).toContain('ClaudeMarkdownTaskItem')
  expect(types('1. [ ] step')).toContain(VirtualDomElements.Ol)
})

test('treats a bracketed text without a space after the marker as plain text', () => {
  expect(classNames('- [x]done')).not.toContain('ClaudeMarkdownTaskItem')
  expect(texts('- [x]done')).toEqual(['[x]done'])
  expect(classNames('- [x](https://a.b) item')).not.toContain('ClaudeMarkdownTaskItem')
})

test('renders a blockquote with inline formatting inside it', () => {
  const markdown = '> quote with **bold**'
  expect(types(markdown)).toEqual([VirtualDomElements.BlockQuote, VirtualDomElements.P, VirtualDomElements.Strong])
  expect(classNames(markdown)).toContain('ClaudeMarkdownBlockquote')
  expect(texts(markdown)).toEqual(['quote with ', 'bold'])
})

test('nests a blockquote inside another for a double marker', () => {
  const markdown = '>> nested'
  expect(types(markdown)).toEqual([VirtualDomElements.BlockQuote, VirtualDomElements.BlockQuote, VirtualDomElements.P])
  expect(texts(markdown)).toEqual(['nested'])
})

test('keeps lists inside a blockquote', () => {
  expect(types('> - one\n> - two')).toEqual([VirtualDomElements.BlockQuote, VirtualDomElements.Ul, VirtualDomElements.Li, VirtualDomElements.Li])
})

test('keeps a bare marker line inside the same blockquote', () => {
  expect(types(['> a', '>', '> b'].join('\n'))).toEqual([VirtualDomElements.BlockQuote, VirtualDomElements.P, VirtualDomElements.P])
})

test('ends a blockquote at the first line that is not quoted', () => {
  const markdown = ['> first', 'second', '', '> third'].join('\n')
  expect(types(markdown)).toEqual([
    VirtualDomElements.BlockQuote,
    VirtualDomElements.P,
    VirtualDomElements.P,
    VirtualDomElements.BlockQuote,
    VirtualDomElements.P,
  ])
  expect(texts(markdown)).toEqual(['first', 'second', 'third'])
})

test('a greater-than sign inside a sentence is not a blockquote', () => {
  expect(types('a > b')).toEqual([VirtualDomElements.P])
})

test('renders italic and strike-through text', () => {
  const markdown = '*italic*, _italic_ and ~~strike~~'
  expect(types(markdown)).toEqual([VirtualDomElements.P, VirtualDomElements.Em, VirtualDomElements.Em, VirtualDomElements.Del])
  expect(texts(markdown)).toEqual(['italic', ', ', 'italic', ' and ', 'strike'])
})

test('renders emphasis around bold and code', () => {
  expect(types('*a **b** `c`*')).toEqual([VirtualDomElements.P, VirtualDomElements.Em, VirtualDomElements.Strong, VirtualDomElements.Code])
})

test('keeps snake_case identifiers, 2*3*4 and unmatched markers as plain text', () => {
  for (const markdown of ['snake_case_name and 2*3*4', 'a * b and c * d', '*unclosed text', '~~not closed', '__init__ and **x']) {
    expect(types(markdown)).toEqual([VirtualDomElements.P])
    expect(texts(markdown)).toEqual([markdown])
  }
})

test('keeps emphasis markers inside inline code raw', () => {
  expect(texts('`*x*`')).toEqual(['*x*'])
  expect(types('`*x*`')).not.toContain(VirtualDomElements.Em)
})

test('keeps underscores inside a bare URL in the link', () => {
  expect(texts('See https://a.b/snake_case_name')).toEqual(['See ', 'https://a.b/snake_case_name'])
})

test('does not let emphasis cross a line break', () => {
  expect(types('*first\nsecond*')).toEqual([VirtualDomElements.P])
})

test('renders inline code inside bold text without backticks', () => {
  expect(types('**`a.ts`**')).toEqual([VirtualDomElements.P, VirtualDomElements.Strong, VirtualDomElements.Code])
  expect(texts('**`a.ts`**')).toEqual(['a.ts'])
})

test('renders inline code inside a heading', () => {
  expect(types('## Using `add`')).toEqual([VirtualDomElements.H3, VirtualDomElements.Code])
  expect(texts('## Using `add`')).toEqual(['Using ', 'add'])
})

test('gives each heading level its own size class', () => {
  expect(getHeadingClassName(1)).toBe('ClaudeMarkdownHeading ClaudeMarkdownHeading1')
  expect(getHeadingClassName(2)).toBe('ClaudeMarkdownHeading ClaudeMarkdownHeading2')
  expect(getHeadingClassName(3)).toBe('ClaudeMarkdownHeading ClaudeMarkdownHeading3')
  expect(getHeadingClassName(4)).toBe('ClaudeMarkdownHeading ClaudeMarkdownHeading4')
})

test('renders levels 5 and 6 with the smallest heading size', () => {
  expect(getHeadingClassName(5)).toBe('ClaudeMarkdownHeading ClaudeMarkdownHeading4')
  expect(getHeadingClassName(6)).toBe('ClaudeMarkdownHeading ClaudeMarkdownHeading4')
})

test('renders the heading level class on the heading element', () => {
  const markdown = ['# One', '## Two', '### Three', '#### Four', '###### Six'].join('\n')
  const headings = nodes(markdown).filter((node: Readonly<Record<string, unknown>>) => String(node.className).startsWith('ClaudeMarkdownHeading'))
  expect(headings.map((node: Readonly<Record<string, unknown>>) => node.className)).toEqual([
    'ClaudeMarkdownHeading ClaudeMarkdownHeading1',
    'ClaudeMarkdownHeading ClaudeMarkdownHeading2',
    'ClaudeMarkdownHeading ClaudeMarkdownHeading3',
    'ClaudeMarkdownHeading ClaudeMarkdownHeading4',
    'ClaudeMarkdownHeading ClaudeMarkdownHeading4',
  ])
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

test('keeps an ordered list open across a nested bullet list', () => {
  const markdown = ['1. a', '   - x', '2. b', '3. c'].join('\n')
  expect(types(markdown)).toEqual([
    VirtualDomElements.Ol,
    VirtualDomElements.Li,
    VirtualDomElements.Ul,
    VirtualDomElements.Li,
    VirtualDomElements.Li,
    VirtualDomElements.Li,
  ])
  expect(texts(markdown)).toEqual(['a', 'x', 'b', 'c'])
})

test('nests an item indented by two spaces under the item above', () => {
  const markdown = ['- a', '  - b', '- c'].join('\n')
  expect(types(markdown)).toEqual([VirtualDomElements.Ul, VirtualDomElements.Li, VirtualDomElements.Ul, VirtualDomElements.Li, VirtualDomElements.Li])
})

test('starts an ordered list at its first number', () => {
  const lists = nodes(['3. a', '4. b'].join('\n')).filter((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Ol)
  expect(lists).toHaveLength(1)
  expect(lists[0].start).toBe(3)
  const defaultList = nodes('1. a').find((node: Readonly<Record<string, unknown>>) => node.type === VirtualDomElements.Ol)
  expect(defaultList?.start).toBeUndefined()
})

test('keeps items separated by blank lines in one ordered list', () => {
  const markdown = ['1. a', '', '2. b'].join('\n')
  expect(types(markdown)).toEqual([VirtualDomElements.Ol, VirtualDomElements.Li, VirtualDomElements.Li])
})

test('a paragraph after a blank line closes the list', () => {
  expect(types(['- a', '', 'after'].join('\n'))).toEqual([VirtualDomElements.Ul, VirtualDomElements.Li, VirtualDomElements.P])
})

test('a list of another type at the same indent starts a new list', () => {
  expect(types(['1. a', '- b'].join('\n'))).toEqual([VirtualDomElements.Ol, VirtualDomElements.Li, VirtualDomElements.Ul, VirtualDomElements.Li])
})

test('a blank line still separates paragraphs', () => {
  expect(types(['a', '', 'b'].join('\n'))).toEqual([VirtualDomElements.P, VirtualDomElements.P])
})

const classNamesOf = (markdown: string, type: number): readonly unknown[] =>
  nodes(markdown)
    .filter((node: Readonly<Record<string, unknown>>) => node.type === type)
    .map((node: Readonly<Record<string, unknown>>) => node.className)

test('renders a GFM table with a header row and body rows', () => {
  const markdown = ['| a | b | c |', '|---|---|---|', '| 1 | 2 | 3 |', '| 4 | 5 | 6 |'].join('\n')
  expect(types(markdown)).toEqual([
    VirtualDomElements.Div,
    VirtualDomElements.Table,
    VirtualDomElements.THead,
    VirtualDomElements.Tr,
    VirtualDomElements.Th,
    VirtualDomElements.Th,
    VirtualDomElements.Th,
    VirtualDomElements.TBody,
    VirtualDomElements.Tr,
    VirtualDomElements.Td,
    VirtualDomElements.Td,
    VirtualDomElements.Td,
    VirtualDomElements.Tr,
    VirtualDomElements.Td,
    VirtualDomElements.Td,
    VirtualDomElements.Td,
  ])
  expect(texts(markdown)).toEqual(['a', 'b', 'c', '1', '2', '3', '4', '5', '6'])
})

test('reads the alignment of each column from the delimiter row', () => {
  const markdown = ['| left | center | right | none |', '|:--|:-:|--:|---|', '| 1 | 2 | 3 | 4 |'].join('\n')
  expect(classNamesOf(markdown, VirtualDomElements.Th)).toEqual([
    'ClaudeMarkdownTableHeaderCell ClaudeMarkdownTableAlignLeft',
    'ClaudeMarkdownTableHeaderCell ClaudeMarkdownTableAlignCenter',
    'ClaudeMarkdownTableHeaderCell ClaudeMarkdownTableAlignRight',
    'ClaudeMarkdownTableHeaderCell',
  ])
  expect(classNamesOf(markdown, VirtualDomElements.Td)).toEqual([
    'ClaudeMarkdownTableCell ClaudeMarkdownTableAlignLeft',
    'ClaudeMarkdownTableCell ClaudeMarkdownTableAlignCenter',
    'ClaudeMarkdownTableCell ClaudeMarkdownTableAlignRight',
    'ClaudeMarkdownTableCell',
  ])
})

test('renders inline code and bold text inside table cells', () => {
  const markdown = ['| Function | Operation |', '|---|---|', '| `read` | **write** the file |'].join('\n')
  expect(types(markdown)).toContain(VirtualDomElements.Code)
  expect(types(markdown)).toContain(VirtualDomElements.Strong)
  expect(texts(markdown)).toContain('read')
  expect(texts(markdown)).toContain('write')
})

test('pads short rows and drops extra cells of long rows', () => {
  const markdown = ['| a | b |', '|---|---|', '| only |', '| 1 | 2 | 3 |'].join('\n')
  expect(classNamesOf(markdown, VirtualDomElements.Td)).toHaveLength(4)
  expect(texts(markdown)).toEqual(['a', 'b', 'only', '1', '2'])
  expect(texts(markdown)).not.toContain('3')
})

test('an escaped pipe stays inside its cell', () => {
  const markdown = ['| a | b |', '|---|---|', '| x \\| y | z |'].join('\n')
  expect(classNamesOf(markdown, VirtualDomElements.Td)).toHaveLength(2)
  expect(texts(markdown)).toEqual(['a', 'b', 'x | y', 'z'])
})

test('a pipe line without a delimiter row stays a paragraph', () => {
  expect(types('a | b')).toEqual([VirtualDomElements.P])
  expect(types(['a | b', 'next line'].join('\n'))).toEqual([VirtualDomElements.P])
})

test('a table ends at a blank line and the text after it is a paragraph', () => {
  const markdown = ['| a |', '|---|', '| 1 |', '', 'after'].join('\n')
  expect(types(markdown)).toEqual([
    VirtualDomElements.Div,
    VirtualDomElements.Table,
    VirtualDomElements.THead,
    VirtualDomElements.Tr,
    VirtualDomElements.Th,
    VirtualDomElements.TBody,
    VirtualDomElements.Tr,
    VirtualDomElements.Td,
    VirtualDomElements.P,
  ])
})

test('a partial table while streaming renders as a table with the rows received so far', () => {
  expect(types(['| a | b |', '|---|---|'].join('\n'))).toContain(VirtualDomElements.Table)
  const partial = ['| a | b |', '|---|---|', '| 1 | 2 |', '| 3'].join('\n')
  expect(types(partial)).toContain(VirtualDomElements.Table)
  expect(types(partial)).not.toContain(VirtualDomElements.P)
  expect(texts(partial)).toEqual(['a', 'b', '1', '2', '3'])
})

test('a thematic break line is not a delimiter row', () => {
  expect(getTableAlignments('---')).toBeUndefined()
  expect(getTableAlignments('|:--|:-:|--:|')).toEqual(['left', 'center', 'right'])
})

test('splits table rows with optional outer pipes and escaped pipes', () => {
  expect(splitTableRow('| a | b |')).toEqual(['a', 'b'])
  expect(splitTableRow('a | b')).toEqual(['a', 'b'])
  expect(splitTableRow('| a \\| b | c |')).toEqual(['a | b', 'c'])
})

test('a thematic break after a table is a rule, not text', () => {
  const markdown = ['| a | b |', '|---|---|', '| 1 | 2 |', '', '---', '', 'after'].join('\n')
  expect(types(markdown)).toEqual([
    VirtualDomElements.Div,
    VirtualDomElements.Table,
    VirtualDomElements.THead,
    VirtualDomElements.Tr,
    VirtualDomElements.Th,
    VirtualDomElements.Th,
    VirtualDomElements.TBody,
    VirtualDomElements.Tr,
    VirtualDomElements.Td,
    VirtualDomElements.Td,
    VirtualDomElements.Hr,
    VirtualDomElements.P,
  ])
  expect(texts(markdown)).not.toContain('---')
})

test('a thematic break between paragraphs renders a rule', () => {
  expect(types(['a', '', '---', '', 'b'].join('\n'))).toEqual([VirtualDomElements.P, VirtualDomElements.Hr, VirtualDomElements.P])
  expect(classNamesOf(['a', '', '---', '', 'b'].join('\n'), VirtualDomElements.Hr)).toEqual(['ClaudeMarkdownRule'])
})

test('a dash underline under a paragraph line is a level 2 heading and not a rule', () => {
  const markdown = ['Title', '---'].join('\n')
  expect(types(markdown)).toEqual([VirtualDomElements.H3])
  expect(classNamesOf(markdown, VirtualDomElements.H3)).toEqual(['ClaudeMarkdownHeading ClaudeMarkdownHeading2'])
  expect(texts(markdown)).toEqual(['Title'])
})

test('a underline heading takes every line of its paragraph', () => {
  expect(texts(['first line', 'second line', '---'].join('\n'))).toEqual(['first line second line'])
})

test('thematic breaks use asterisks and underscores, and spaced dashes are not list items', () => {
  expect(types('***')).toEqual([VirtualDomElements.Hr])
  expect(types('___')).toEqual([VirtualDomElements.Hr])
  expect(types('- - -')).toEqual([VirtualDomElements.Hr])
  expect(types('* * *')).toEqual([VirtualDomElements.Hr])
})

test('a thematic break ends a list', () => {
  expect(types(['- one', '- two', '---'].join('\n'))).toEqual([
    VirtualDomElements.Ul,
    VirtualDomElements.Li,
    VirtualDomElements.Li,
    VirtualDomElements.Hr,
  ])
})

test('a delimiter row with pipes still starts a table after a paragraph', () => {
  expect(types(['| a | b |', '|---|---|', '| 1 | 2 |'].join('\n'))).toContain(VirtualDomElements.Table)
})

test('two dashes under a paragraph line stay paragraph text', () => {
  expect(types(['Title', '--'].join('\n'))).toEqual([VirtualDomElements.P])
})

test('gives a dash-underlined heading the lines of its paragraph and underline, and a rule its own line', () => {
  const blocks: (readonly [unknown, number, number])[] = []
  const marker = (node: Readonly<TreeNode>, firstLine: number, lastLine: number): TreeNode => {
    blocks.push([node.node.type, firstLine, lastLine])
    return node
  }

  renderMarkdown('Title\ncontinued\n---\n\nafter\n\n***\n\nlast', noHighlighter, undefined, '', marker)

  expect(blocks).toEqual([
    [VirtualDomElements.H3, 0, 2],
    [VirtualDomElements.P, 4, 4],
    [VirtualDomElements.Hr, 6, 6],
    [VirtualDomElements.P, 8, 8],
  ])
})
