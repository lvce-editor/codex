import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { flatten } from '../src/parts/Flatten/Flatten.ts'
import { renderMarkdown } from '../src/parts/RenderMarkdown/RenderMarkdown.ts'

type Node = Readonly<Record<string, unknown>>

const copyNameOf = (codeIndex: number): string => `copyCodeBlock:e1:0:${codeIndex}`

const nodesOf = (markdown: string, copyName?: (codeIndex: number) => string): Node[] =>
  renderMarkdown(markdown, undefined, copyName).flatMap((tree: TreeNode): Node[] => [...flatten(tree)])

const withClass = (nodes: readonly Node[], className: string): Node[] => nodes.filter((node) => node.className === className)

test('a code block in a response has a header with its label and a copy button named for its index', () => {
  const markdown = ['```ts', 'const a = 1', '```', '', '```', 'plain', '```'].join('\n')
  const nodes = nodesOf(markdown, copyNameOf)
  const buttons = nodes.filter((node) => node.type === VirtualDomElements.Button)
  expect(buttons.map((node) => node.name)).toStrictEqual(['copyCodeBlock:e1:0:0', 'copyCodeBlock:e1:0:1'])
  expect(buttons[0]).toMatchObject({ ariaLabel: 'Copy code', onClick: 'handleClick' })
  expect(withClass(nodes, 'ClaudeCodeBlockHeader')).toHaveLength(2)
  // The text of a span is the node after it in the flattened tree.
  const labelIndex = nodes.findIndex((node) => node.className === 'ClaudeCodeBlockLanguage')
  expect(nodes[labelIndex + 1]).toMatchObject({ text: 'TypeScript', type: VirtualDomElements.Text })
})

test('a block without a language has a copy button but no label', () => {
  const nodes = nodesOf('```\nplain\n```', copyNameOf)
  expect(nodes.filter((node) => node.type === VirtualDomElements.Button)).toHaveLength(1)
  expect(withClass(nodes, 'ClaudeCodeBlockLanguage')).toHaveLength(0)
})

test('without copy names, code blocks render no header', () => {
  const nodes = nodesOf('```ts\nconst a = 1\n```')
  expect(withClass(nodes, 'ClaudeCodeBlockHeader')).toHaveLength(0)
  expect(nodes.filter((node) => node.type === VirtualDomElements.Button)).toHaveLength(0)
})
