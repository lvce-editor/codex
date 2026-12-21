import { expect, test } from '@jest/globals'
import type { ClaudeEntry, OutputBlock, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { ClaudeViewState } from '../src/parts/Render/Render.ts'
import { formatDuration } from '../src/parts/FormatDuration/FormatDuration.ts'
import { groupBlocks, type TimelineNode } from '../src/parts/GroupBlocks/GroupBlocks.ts'
import { createInitialState } from '../src/parts/InitialState/InitialState.ts'
import { render } from '../src/parts/Render/Render.ts'

type RenderedNode = Readonly<Record<string, unknown>>

const tool = (id: string, name: string, input: Readonly<Record<string, unknown>>, extra: Partial<ToolBlock> = {}): ToolBlock => ({
  id,
  input: JSON.stringify(input),
  name,
  result: '',
  status: 'done',
  type: 'tool',
  ...extra,
})

const agent = (id: string, description: string, extra: Partial<ToolBlock> = {}): ToolBlock =>
  tool(id, 'Agent', { description, prompt: 'Count lines', subagent_type: 'general-purpose' }, extra)

const entry = (blocks: readonly OutputBlock[], status: ClaudeEntry['status'] = 'completed'): ClaudeEntry => ({
  blocks,
  error: '',
  errorDetail: '',
  errorKind: '',
  id: 'run-1',
  output: '',
  prompt: 'Count lines',
  rateLimit: null,
  status,
})

const stateWith = (blocks: readonly OutputBlock[], expandedTools: readonly string[] = []): ClaudeViewState => ({
  ...createInitialState(),
  entries: [entry(blocks)],
  expandedTools,
})

const hasClass = (node: RenderedNode, className: string): boolean =>
  typeof node.className === 'string' && node.className.split(' ').includes(className)

/**
The rendered nodes inside the first node with the class, in order.
*/
const getDescendants = (nodes: readonly RenderedNode[], className: string): readonly RenderedNode[] => {
  const start = nodes.find((node) => hasClass(node, className))
  if (!start) {
    return []
  }
  const index = nodes.indexOf(start)
  let remaining = Number(start.childCount)
  let end = index + 1
  while (remaining > 0) {
    remaining += Number(nodes[end].childCount || 0) - 1
    end++
  }
  return nodes.slice(index + 1, end)
}

const getText = (nodes: readonly RenderedNode[]): string =>
  nodes
    .map((node) => node.text)
    .filter((text) => typeof text === 'string')
    .join('|')

const subagentBlocks: readonly OutputBlock[] = [
  agent('agent-1', 'Count lines in math.js', { durationMs: 9274, result: 'Async agent launched successfully.' }),
  tool('bash-1', 'Bash', { command: 'wc -l math.js' }, { parentToolUseId: 'agent-1', result: 'Permission denied', status: 'error' }),
  { parentToolUseId: 'agent-1', text: 'Bash is denied.', type: 'text' },
  tool('read-1', 'Read', { file_path: 'math.js' }, { parentToolUseId: 'agent-1', result: 'export const add = 1' }),
  { text: 'math.js has 1 line.', type: 'text' },
]

// The id of a tool call, or the text of another block.
const getBlockLabel = (block: Readonly<OutputBlock>): string => {
  if (block.type === 'tool') {
    return block.id
  }
  return block.type === 'compact' ? block.summary : block.text
}

test('groups the blocks of subagents under their Agent tool call in order', () => {
  const nodes = groupBlocks(subagentBlocks)

  const describe = (node: TimelineNode): unknown => [getBlockLabel(node.block), node.children.map(describe)]
  expect(nodes.map(describe)).toStrictEqual([
    [
      'agent-1',
      [
        ['bash-1', []],
        ['Bash is denied.', []],
        ['read-1', []],
      ],
    ],
    ['math.js has 1 line.', []],
  ])
})

test('groups the blocks of parallel subagents under the right Agent tool call', () => {
  const nodes = groupBlocks([
    agent('agent-1', 'First'),
    agent('agent-2', 'Second'),
    tool('read-2', 'Read', { file_path: 'b.js' }, { parentToolUseId: 'agent-2' }),
    tool('read-1', 'Read', { file_path: 'a.js' }, { parentToolUseId: 'agent-1' }),
    { parentToolUseId: 'agent-2', text: 'b has 2 lines', type: 'text' },
  ])

  expect(nodes.map((node) => node.children.map((child) => getBlockLabel(child.block)))).toStrictEqual([['read-1'], ['read-2', 'b has 2 lines']])
})

test('nests the subagent of a subagent', () => {
  const nodes = groupBlocks([
    agent('agent-1', 'Outer'),
    agent('agent-2', 'Inner', { parentToolUseId: 'agent-1' }),
    tool('read-1', 'Read', { file_path: 'a.js' }, { parentToolUseId: 'agent-2' }),
  ])

  expect(nodes).toHaveLength(1)
  expect(nodes[0].children[0].children[0].block).toStrictEqual(expect.objectContaining({ id: 'read-1' }))
})

test('keeps blocks of an unknown or later Agent tool call at the top level', () => {
  const nodes = groupBlocks([
    { parentToolUseId: 'missing', text: 'Orphan', type: 'text' },
    tool('read-1', 'Read', { file_path: 'a.js' }, { parentToolUseId: 'agent-1' }),
    agent('agent-1', 'Later', { parentToolUseId: 'read-1' }),
  ])

  expect(nodes).toHaveLength(2)
  expect(nodes[1].children.map((child) => child.block.type)).toStrictEqual(['tool'])
})

test('formats how long a subagent worked', () => {
  expect(formatDuration(0)).toBe('0s')
  expect(formatDuration(9274)).toBe('9s')
  expect(formatDuration(125_000)).toBe('2m 5s')
  expect(formatDuration(3_780_000)).toBe('1h 3m')
  expect(formatDuration(-5)).toBe('0s')
})

test('renders an Agent tool call collapsed with its description and duration', () => {
  const nodes = render(stateWith(subagentBlocks))

  const timeline = getDescendants(nodes, 'ClaudeTimeline')
  const topLevel = timeline.filter((node) => hasClass(node, 'ClaudeTimelineItem') || hasClass(node, 'ClaudeAssistantText'))
  expect(topLevel).toHaveLength(2)
  const card = getDescendants(nodes, 'ClaudeAgentCall')
  // The Open transcript button has a visually hidden label.
  expect(getText(card)).toBe('Agent|Count lines in math.js|9s|Open transcript')
  expect(nodes.find((node) => hasClass(node, 'ClaudeAgentHeader'))).toStrictEqual(
    expect.objectContaining({ ariaExpanded: false, name: 'toggleTool:agent-1', onClick: 'handleClick' }),
  )
  // The launch message and the subagent activity are hidden.
  expect(nodes.filter((node) => hasClass(node, 'ClaudeToolResult'))).toHaveLength(0)
  expect(getText(nodes)).not.toContain('Bash is denied.')
})

test('renders the activity of an expanded Agent tool call inside it', () => {
  const nodes = render(stateWith(subagentBlocks, ['agent-1']))

  const children = getDescendants(nodes, 'ClaudeAgentChildren')
  const items = children.filter((node) => hasClass(node, 'ClaudeTimelineItem') || hasClass(node, 'ClaudeAssistantText'))
  expect(items).toHaveLength(3)
  expect(getText(children)).toBe('Bash|Failed|wc -l math.js|Copy command|IN|wc -l math.js|OUT|Permission denied|Bash is denied.|Read|math.js|1 line')
  // The failed tool call of the subagent shows as failed with a badge, the Agent
  // tool call with its own status.
  expect(hasClass(items[0], 'ClaudeDotFailure')).toBe(true)
  const card = nodes.find((node) => hasClass(node, 'ClaudeAgentCall'))
  expect(card && hasClass(card, 'ClaudeDotSuccess')).toBe(true)
  expect(nodes.find((node) => hasClass(node, 'ClaudeAgentHeader'))).toStrictEqual(expect.objectContaining({ ariaExpanded: true }))
  // The result of the Agent tool call follows the activity.
  const card0 = getDescendants(nodes, 'ClaudeAgentCall')
  expect(getText(card0).endsWith('Async agent launched successfully.')).toBe(true)
})

test('renders a failed Agent tool call as failed', () => {
  const nodes = render(stateWith([agent('agent-1', 'Count lines', { result: 'Agent failed.', status: 'error' })]))

  const card = nodes.find((node) => hasClass(node, 'ClaudeAgentCall'))
  expect(card && hasClass(card, 'ClaudeDotFailure')).toBe(true)
})

test('renders blocks of an unknown Agent tool call at the top level', () => {
  const nodes = render(
    stateWith([
      tool('bash-1', 'Bash', { command: 'ls' }, { parentToolUseId: 'missing', result: 'a.txt' }),
      { parentToolUseId: 'missing', text: 'Orphan text', type: 'text' },
    ]),
  )

  expect(nodes.filter((node) => hasClass(node, 'ClaudeAgentCall'))).toHaveLength(0)
  expect(nodes.filter((node) => hasClass(node, 'ClaudeTimelineItem') || hasClass(node, 'ClaudeAssistantText'))).toHaveLength(2)
  expect(getText(nodes)).toContain('Orphan text')
})
