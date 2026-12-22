import { expect, test } from '@jest/globals'
import type { HighlightedLine } from '../src/parts/HighlightedCode/HighlightedCode.ts'
import type { SyntaxLanguage } from '../src/parts/SyntaxLanguage/SyntaxLanguage.ts'
import { createCodeHighlighter, maxHighlightedLength } from '../src/parts/CreateCodeHighlighter/CreateCodeHighlighter.ts'
import { findSyntaxLanguage } from '../src/parts/FindSyntaxLanguage/FindSyntaxLanguage.ts'
import { getCodeFence } from '../src/parts/GetCodeFence/GetCodeFence.ts'
import { parseHighlightedCode } from '../src/parts/ParseHighlightedCode/ParseHighlightedCode.ts'
import { toSyntaxLanguages } from '../src/parts/ToSyntaxLanguages/ToSyntaxLanguages.ts'

const languages: readonly SyntaxLanguage[] = [
  { extensions: ['.js', '.mjs'], id: 'javascript', tokenize: '/extensions/builtin.language-basics-javascript/src/tokenizeJavaScript.js' },
  {
    aliases: ['TypeScript'],
    extensions: ['.ts'],
    id: 'typescript',
    tokenize: '/extensions/builtin.language-basics-typescript/src/tokenizeTypeScript.js',
  },
  { aliases: ['bash', 'sh'], id: 'shellscript', tokenize: '/extensions/builtin.language-basics-shellscript/src/tokenizeShellScript.js' },
]

test('finds the language of a fence by id, alias or file extension', () => {
  expect(findSyntaxLanguage(languages, 'javascript')?.id).toBe('javascript')
  expect(findSyntaxLanguage(languages, 'js')?.id).toBe('javascript')
  expect(findSyntaxLanguage(languages, 'MJS')?.id).toBe('javascript')
  expect(findSyntaxLanguage(languages, 'typescript')?.id).toBe('typescript')
  expect(findSyntaxLanguage(languages, 'ts')?.id).toBe('typescript')
  expect(findSyntaxLanguage(languages, 'bash')?.id).toBe('shellscript')
})

test('an unknown language or a fence without a language has no syntax highlighting', () => {
  expect(findSyntaxLanguage(languages, 'foo')).toBeUndefined()
  expect(findSyntaxLanguage(languages, '')).toBeUndefined()
  expect(findSyntaxLanguage([], 'js')).toBeUndefined()
})

test('keeps only languages with an id and a tokenizer', () => {
  expect(
    toSyntaxLanguages([
      { aliases: ['JS', 1], extensions: ['.js'], id: 'javascript', tokenize: '/tokenizeJavaScript.js' },
      { id: 'plaintext' },
      { id: 'empty', tokenize: '' },
      { id: 'bad', tokenize: 1 },
      null,
      'json',
    ]),
  ).toStrictEqual([{ aliases: ['JS'], extensions: ['.js'], id: 'javascript', tokenize: '/tokenizeJavaScript.js' }])
  expect(toSyntaxLanguages(undefined)).toStrictEqual([])
  expect(toSyntaxLanguages({ id: 'javascript' })).toStrictEqual([])
})

test('the fence is longer than any run of backticks in the code', () => {
  expect(getCodeFence('const a = 1')).toBe('```')
  expect(getCodeFence('`a` ``b``')).toBe('```')
  expect(getCodeFence('```js\n```')).toBe('````')
  expect(getCodeFence('`````')).toBe('``````')
})

test('parses the tokens of a highlighted block, one line per source line', () => {
  const html =
    '<pre><code class="language-js"><span class="Token Keyword">const</span><span class="Token Whitespace"> </span>' +
    '<span class="Token String">&quot;&lt;a&gt; &amp; &#39;b&#39;&quot;</span>\n\n<span class="Token Comment">// c</span>\n</code></pre>\n'
  expect(parseHighlightedCode(html, ['const "<a> & \'b\'"', '', '// c'])).toStrictEqual([
    [
      { className: 'Token Keyword', text: 'const' },
      { className: 'Token Whitespace', text: ' ' },
      { className: 'Token String', text: '"<a> & \'b\'"' },
    ],
    [],
    [{ className: 'Token Comment', text: '// c' }],
  ])
})

test('a block that was not highlighted or does not match the source stays plain', () => {
  // Without a tokenizer, the markdown worker renders escaped text.
  expect(parseHighlightedCode('<pre><code class="language-foo">a &lt; b\n</code></pre>\n', ['a < b'])).toBeUndefined()
  // Other line counts or texts than the source.
  expect(parseHighlightedCode('<pre><code><span class="Token Text">a</span>\n</code></pre>\n', ['a', 'b'])).toBeUndefined()
  expect(parseHighlightedCode('<pre><code><span class="Token Text">a</span>\n</code></pre>\n', ['b'])).toBeUndefined()
  // Only empty lines have no tokens to color.
  expect(parseHighlightedCode('<pre><code>\n</code></pre>\n', [''])).toBeUndefined()
  expect(parseHighlightedCode('<p>a</p>', ['a'])).toBeUndefined()
  expect(parseHighlightedCode(undefined, ['a'])).toBeUndefined()
})

// Lets the queued tokenization and its promise callbacks run.
const tick = async (): Promise<void> => {
  for (let index = 0; index < 10; index++) {
    await Promise.resolve()
  }
}

const tokensOf = (lines: readonly string[]): readonly HighlightedLine[] => lines.map((line) => [{ className: 'Token Text', text: line }])

test('a block is plain until its tokens are known, then the view rerenders', async () => {
  const requests: [string, readonly string[]][] = []
  let changes = 0
  const highlighter = createCodeHighlighter(
    async (language, lines) => {
      requests.push([language, lines])
      return tokensOf(lines)
    },
    () => changes++,
  )
  expect(highlighter.highlight('js', ['const a = 1'])).toBeUndefined()
  await tick()
  expect(requests).toStrictEqual([['js', ['const a = 1']]])
  expect(changes).toBe(1)
  expect(highlighter.highlight('js', ['const a = 1'])).toStrictEqual(tokensOf(['const a = 1']))
  await tick()
  expect(requests).toHaveLength(1)
})

test('blocks without a language, with an unknown language or that are too large stay plain', async () => {
  const requests: string[] = []
  let changes = 0
  const highlighter = createCodeHighlighter(
    async (language) => {
      requests.push(language)
      if (language === 'foo') {
        return undefined
      }
      throw new Error('tokenizer failed')
    },
    () => changes++,
  )
  expect(highlighter.highlight('', ['a'])).toBeUndefined()
  expect(highlighter.highlight('js', [])).toBeUndefined()
  expect(highlighter.highlight('js', ['a'.repeat(maxHighlightedLength + 1)])).toBeUndefined()
  await tick()
  expect(requests).toStrictEqual([])
  expect(highlighter.highlight('foo', ['a'])).toBeUndefined()
  await tick()
  expect(highlighter.highlight('broken', ['a'])).toBeUndefined()
  await tick()
  expect(requests).toStrictEqual(['foo', 'broken'])
  expect(changes).toBe(2)
  // Plain results are remembered, so they are not tokenized again.
  expect(highlighter.highlight('foo', ['a'])).toBeUndefined()
  expect(highlighter.highlight('broken', ['a'])).toBeUndefined()
  await tick()
  expect(requests).toStrictEqual(['foo', 'broken'])
})

test('while a block is tokenized, only the newest missing block waits', async () => {
  const requests: (readonly string[])[] = []
  const pending: (() => void)[] = []
  const finish = (): void => pending.shift()?.()
  const highlighter = createCodeHighlighter(
    async (_language, lines) => {
      requests.push(lines)
      const { promise, resolve } = Promise.withResolvers<void>()
      pending.push(resolve)
      await promise
      return tokensOf(lines)
    },
    () => {},
  )
  highlighter.highlight('js', ['a'])
  await tick()
  // A streaming block grows while the first version is tokenized.
  highlighter.highlight('js', ['a', 'b'])
  highlighter.highlight('js', ['a', 'b', 'c'])
  await tick()
  expect(requests).toStrictEqual([['a']])
  finish()
  await tick()
  // The rerender requests the current version of the block.
  expect(highlighter.highlight('js', ['a', 'b', 'c'])).toBeUndefined()
  await tick()
  expect(requests).toStrictEqual([['a'], ['a', 'b', 'c']])
  finish()
  await tick()
  expect(highlighter.highlight('js', ['a', 'b', 'c'])).toStrictEqual(tokensOf(['a', 'b', 'c']))
})

test('a disposed highlighter neither tokenizes nor rerenders', async () => {
  let changes = 0
  const pending: (() => void)[] = []
  const highlighter = createCodeHighlighter(
    async (_language, lines) => {
      const { promise, resolve } = Promise.withResolvers<void>()
      pending.push(resolve)
      await promise
      return tokensOf(lines)
    },
    () => changes++,
  )
  highlighter.highlight('js', ['a'])
  await tick()
  highlighter.dispose()
  pending.shift()?.()
  await tick()
  expect(changes).toBe(0)
  expect(highlighter.highlight('js', ['a'])).toBeUndefined()
})
