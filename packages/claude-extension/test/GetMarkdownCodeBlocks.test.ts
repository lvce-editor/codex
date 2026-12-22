import { expect, test } from '@jest/globals'
import { getMarkdownCodeBlocks } from '../src/parts/GetMarkdownCodeBlocks/GetMarkdownCodeBlocks.ts'

test('the fenced code blocks of a text are returned with their language and lines', () => {
  const markdown = ['Text', '```ts', 'const a = 1', '```', '', '```', 'plain', '```'].join('\n')
  expect(getMarkdownCodeBlocks(markdown)).toStrictEqual([
    { language: 'ts', lines: ['const a = 1'] },
    { language: '', lines: ['plain'] },
  ])
})

test('code blocks in a blockquote are numbered with the others, in order', () => {
  const markdown = ['```js', 'a', '```', '', '> ```py', '> b', '> ```', '', '```', 'c', '```'].join('\n')
  expect(getMarkdownCodeBlocks(markdown).map((block) => block.lines)).toStrictEqual([['a'], ['b'], ['c']])
})

test('an unclosed fence of a streaming text is a code block', () => {
  expect(getMarkdownCodeBlocks('```ts\nconst a')).toStrictEqual([{ language: 'ts', lines: ['const a'] }])
})

test('a text without code blocks has none', () => {
  expect(getMarkdownCodeBlocks('Just **text**\n\n- item')).toStrictEqual([])
})
