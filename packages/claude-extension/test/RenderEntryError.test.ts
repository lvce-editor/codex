import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../src/parts/VirtualDom/VirtualDom.ts'
import { renderEntryError } from '../src/parts/RenderEntryError/RenderEntryError.ts'

const createEntry = (status: ClaudeEntry['status']): ClaudeEntry => ({
  blocks: [],
  error: 'Claude is overloaded right now. Try again in a moment.',
  errorDetail: 'API Error: 529 Overloaded',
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

// The text of the nodes and their descendants.
const getText = (tree: TreeNode): string => (typeof tree.node.text === 'string' ? tree.node.text : '') + tree.children.map(getText).join('')

// The actions of an error row: Copy, then Try again when the turn failed.
const getActions = (nodes: readonly TreeNode[]): readonly TreeNode[] => {
  const actions = nodes[0].children.find((child) => child.node.className === 'ClaudeErrorActions')
  if (!actions) {
    throw new Error('Expected error actions')
  }
  return actions.children
}

test('renders an API error as one row with the message of the CLI, Copy and Try again', () => {
  const nodes = renderEntryError(createEntry('failed'), null, false)

  expect(getClassNames(nodes)).toStrictEqual(['ClaudeErrorRow'])
  expect(getClassNames(nodes[0].children)).toStrictEqual(['ClaudeErrorMessage', 'ClaudeErrorActions'])
  expect(getText(nodes[0].children[0])).toBe('API Error: 529 Overloaded')
  expect(classNames(nodes)).not.toContain('ClaudeErrorDetail')
  const actions = getProps(getActions(nodes))
  expect(actions.map((node) => node.className)).toStrictEqual(['ClaudeResponseAction ClaudeErrorCopyButton', 'ClaudeRetryButton'])
  expect(actions[0]).toStrictEqual(expect.objectContaining({ name: 'copyError:run-1', onClick: 'handleClick', title: 'Copy error' }))
  expect(actions[1]).toStrictEqual(expect.objectContaining({ name: 'retryEntry:run-1', onClick: 'handleClick', title: 'Try again' }))
  expect(actions[1]).not.toHaveProperty('disabled')
})

test('disables Try again while another turn runs', () => {
  const nodes = renderEntryError(createEntry('failed'), null, true)

  expect(getProps(getActions(nodes))[1]).toStrictEqual(expect.objectContaining({ disabled: true, name: 'retryEntry:run-1' }))
})

test('keeps the friendly text of a login error as a hint under the message of the CLI', () => {
  const entry: ClaudeEntry = {
    ...createEntry('failed'),
    error: 'Claude Code is not logged in. Run "claude auth login" in a terminal, then try again.',
    errorDetail: 'Not logged in · Please run /login',
    errorKind: 'notLoggedIn',
  }
  const nodes = renderEntryError(entry, null, false)

  expect(getClassNames(nodes[0].children)).toStrictEqual(['ClaudeErrorMessage', 'ClaudeErrorHint', 'ClaudeErrorActions'])
  expect(getText(nodes[0].children[0])).toBe('Not logged in · Please run /login')
  expect(getText(nodes[0].children[1])).toBe(entry.error)
})

test('keeps the technical detail of errors that are not from the CLI', () => {
  const entry: ClaudeEntry = {
    ...createEntry('failed'),
    error: 'Claude ended without a result because its output could not be read.',
    errorDetail: 'Received 2 line(s) that are not stream-json.',
    errorKind: 'malformedOutput',
  }
  const nodes = renderEntryError(entry, null, false)

  expect(getClassNames(nodes[0].children)).toStrictEqual(['ClaudeErrorMessage', 'ClaudeErrorDetail', 'ClaudeErrorActions'])
  expect(getText(nodes[0].children[0])).toBe(entry.error)
})

test('does not render Try again for stopped or successful turns', () => {
  const stopped = renderEntryError(createEntry('stopped'), null, false)
  expect(classNames(stopped)).not.toContain('ClaudeRetryButton')
  expect(classNames(stopped)).toContain('ClaudeResponseAction ClaudeErrorCopyButton')
  const successful = { ...createEntry('completed'), error: '', errorDetail: '', errorKind: '' as const }
  expect(renderEntryError(successful, null, false)).toStrictEqual([])
})

test('renders a crash as a banner with the exit code and the stderr, then Try again', () => {
  const nodes = renderEntryError(crashed(), null, false)

  expect(getClassNames(nodes)).toStrictEqual(['ClaudeErrorBanner', 'ClaudeRetryButton'])
  expect(classNames(nodes)).toStrictEqual(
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
  expect(getClassNames(dismissed)).toStrictEqual(['ClaudeRetryButton'])
  expect(getClassNames(otherDismissed)).toStrictEqual(['ClaudeErrorBanner', 'ClaudeRetryButton'])
})

test('keeps the plain error message of other errors', () => {
  const classes = getClassNames(renderEntryError(crashed({ error: 'Overloaded', errorDetail: '', errorKind: 'overloaded' }), null, false))

  expect(classes).toStrictEqual(['ClaudeErrorRow'])
})

test('renders nothing without an error on a successful turn', () => {
  expect(renderEntryError(crashed({ error: '', errorKind: '', status: 'completed' }), null, false)).toStrictEqual([])
})
