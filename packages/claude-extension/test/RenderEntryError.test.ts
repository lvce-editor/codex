import { expect, test } from '@jest/globals'
import type { ClaudeEntry } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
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

// Each element is a tree of { node, children }, where node has its properties.
const getProps = (nodes: readonly unknown[]): readonly Readonly<Record<string, unknown>>[] =>
  nodes.map((tree) => (tree as { readonly node: Record<string, unknown> }).node)

const getClassNames = (nodes: readonly unknown[]): readonly unknown[] => getProps(nodes).map((node) => node.className)

const renderStoppedError = (): readonly unknown[] => renderEntryError(createEntry('stopped'), null, false)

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
  expect(getClassNames(renderStoppedError())).not.toContain('ClaudeRetryButton')
  const successful = { ...createEntry('completed'), error: '', errorDetail: '', errorKind: '' as const }
  expect(renderEntryError(successful, null, false)).toEqual([])
})
