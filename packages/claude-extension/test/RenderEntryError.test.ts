import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { renderEntryError } from '../src/parts/RenderEntryError/RenderEntryError.ts'

const crashed = (overrides: Partial<ClaudeEntry> = {}): ClaudeEntry => ({
  blocks: [{ text: 'Partial answer', type: 'text' }],
  error: 'Claude Code process exited with code 1.',
  errorDetail: 'Invalid API key',
  errorKind: 'exitCode',
  id: 'run-1',
  output: 'Partial answer',
  prompt: 'Hello',
  rateLimit: null,
  status: 'failed',
  ...overrides,
})

// The class names of the nodes, text nodes have none.
const classNames = (nodes: readonly TreeNode[]): string[] =>
  nodes.flatMap((treeNode) => {
    const own = typeof treeNode.node.className === 'string' && treeNode.node.className ? [treeNode.node.className] : []
    return [...own, ...classNames(treeNode.children)]
  })

test('renders a crash as a banner with the exit code and the stderr', () => {
  const nodes = renderEntryError(crashed(), null)

  expect(nodes).toHaveLength(1)
  expect(classNames(nodes)).toEqual(
    expect.arrayContaining(['ClaudeErrorBanner', 'ClaudeErrorMessage', 'ClaudeErrorStderr', 'ClaudeErrorBannerAction', 'ClaudeErrorBannerDismiss']),
  )
})

test('renders a crash without stderr without an empty stderr box', () => {
  const classes = classNames(renderEntryError(crashed({ errorDetail: '' }), null))

  expect(classes).toContain('ClaudeErrorBanner')
  expect(classes).not.toContain('ClaudeErrorStderr')
})

test('hides the banner of a dismissed crash', () => {
  expect(renderEntryError(crashed(), null, ['run-1'])).toEqual([])
  expect(renderEntryError(crashed(), null, ['other-run'])).toHaveLength(1)
})

test('keeps the plain error message of other errors', () => {
  const classes = classNames(renderEntryError(crashed({ error: 'Overloaded', errorDetail: '', errorKind: 'overloaded' }), null))

  expect(classes).toEqual(['ClaudeErrorMessage'])
})

test('renders nothing without an error', () => {
  expect(renderEntryError(crashed({ error: '', errorKind: '' }), null)).toEqual([])
})
