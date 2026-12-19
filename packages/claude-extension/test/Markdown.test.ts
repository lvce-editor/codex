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
