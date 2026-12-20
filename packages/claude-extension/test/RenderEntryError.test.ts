import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { renderEntryError } from '../src/parts/RenderEntryError/RenderEntryError.ts'

const createEntry = (status: ClaudeEntry['status']): ClaudeEntry => ({
  blocks: [],
  error: 'API Error: 529 Overloaded',
  errorDetail: 'Overloaded',
  errorKind: 'overloaded',
  id: 'run-1',
  output: '',
  prompt: 'Hi',
  rateLimit: null,
  status,
})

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

// Each element is a tree of { node, children }, where node has its properties.
const getProps = (nodes: readonly TreeNode[]): readonly Readonly<Record<string, unknown>>[] => nodes.map((tree) => tree.node)

const getClassNames = (nodes: readonly TreeNode[]): readonly unknown[] => getProps(nodes).map((node) => node.className)

// The class names of the nodes and their descendants, text nodes have none.
const classNames = (nodes: readonly TreeNode[]): string[] =>
  nodes.flatMap((treeNode) => {
    const own = typeof treeNode.node.className === 'string' && treeNode.node.className ? [treeNode.node.className] : []
    return [...own, ...classNames(treeNode.children)]
  })

test('renders Try again under a failed turn', () => {
  const nodes = renderEntryError(createEntry('failed'), null, false)

  expect(getClassNames(nodes)).toEqual(['ClaudeErrorMessage', 'ClaudeErrorDetail', 'ClaudeRetryButton'])
  expect(getProps(nodes)[2]).toEqual(expect.objectContaining({ name: 'retryEntry:run-1', onClick: 'handleClick', title: 'Try again' }))
  expect(getProps(nodes)[2]).not.toHaveProperty('disabled')
})

test('disables Try again while another turn runs', () => {
  const nodes = renderEntryError(createEntry('failed'), null, true)

  expect(getProps(nodes)[2]).toEqual(expect.objectContaining({ disabled: true, name: 'retryEntry:run-1' }))
})

test('does not render Try again for stopped or successful turns', () => {
  const stopped = renderEntryError(createEntry('stopped'), null, false)
  expect(getClassNames(stopped)).not.toContain('ClaudeRetryButton')
  const successful = { ...createEntry('completed'), error: '', errorDetail: '', errorKind: '' as const }
  expect(renderEntryError(successful, null, false)).toEqual([])
})

test('renders a crash as a banner with the exit code and the stderr, then Try again', () => {
  const nodes = renderEntryError(crashed(), null, false)

  expect(getClassNames(nodes)).toEqual(['ClaudeErrorBanner', 'ClaudeRetryButton'])
  expect(classNames(nodes)).toEqual(
    expect.arrayContaining(['ClaudeErrorBanner', 'ClaudeErrorMessage', 'ClaudeErrorStderr', 'ClaudeErrorBannerAction', 'ClaudeErrorBannerDismiss']),
  )
})

test('renders a crash without stderr without an empty stderr box', () => {
  const classes = classNames(renderEntryError(crashed({ errorDetail: '' }), null, false))

  expect(classes).toContain('ClaudeErrorBanner')
  expect(classes).not.toContain('ClaudeErrorStderr')
})

test('hides the banner of a dismissed crash but keeps Try again', () => {
  const dismissed = renderEntryError(crashed(), null, false, ['run-1'])
  const otherDismissed = renderEntryError(crashed(), null, false, ['other-run'])
  expect(getClassNames(dismissed)).toEqual(['ClaudeRetryButton'])
  expect(getClassNames(otherDismissed)).toEqual(['ClaudeErrorBanner', 'ClaudeRetryButton'])
})

test('keeps the plain error message of other errors', () => {
  const classes = getClassNames(renderEntryError(crashed({ error: 'Overloaded', errorDetail: '', errorKind: 'overloaded' }), null, false))

  expect(classes).toEqual(['ClaudeErrorMessage', 'ClaudeRetryButton'])
})

test('renders nothing without an error on a successful turn', () => {
  expect(renderEntryError(crashed({ error: '', errorKind: '', status: 'completed' }), null, false)).toEqual([])
})
