// cspell:ignore backgrounded

import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { OutputBlock, ToolBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { StreamState } from '../src/parts/StreamJsonParser/StreamJsonParser.ts'
import { createStreamState } from '../src/parts/CreateStreamState/CreateStreamState.ts'
import { handleClaudeEvent } from '../src/parts/HandleClaudeEvent/HandleClaudeEvent.ts'

// The events follow claude 2.1.352 with --output-format stream-json --verbose
// --include-partial-messages, where a subagent of the Agent tool reports
// complete messages with the id of the tool call as parent_tool_use_id.

const apply = (events: readonly unknown[], times: readonly number[] = []): StreamState => {
  let state = createStreamState()
  for (const [index, event] of events.entries()) {
    state = handleClaudeEvent(state, event, times[index] ?? 1000)
  }
  return state
}

const toolAt = (state: StreamState, index: number): ToolBlock => {
  const block = state.blocks[index]
  assert.ok(block.type === 'tool')
  return block
}

const streamEvent = (event: Readonly<Record<string, unknown>>, parent: string | null = null): unknown => ({
  event,
  parent_tool_use_id: parent,
  session_id: 'session-1',
  type: 'stream_event',
})

const assistant = (content: readonly unknown[], parent: string | null, uuid = ''): unknown => ({
  message: { content, id: `message-${uuid || Math.random()}`, role: 'assistant' },
  parent_tool_use_id: parent,
  type: 'assistant',
  ...(uuid && { uuid }),
})

const toolResult = (id: string, content: string, parent: string | null, isError = false): unknown => ({
  message: {
    content: [{ content, ...(isError && { is_error: true }), tool_use_id: id, type: 'tool_result' }],
    role: 'user',
  },
  parent_tool_use_id: parent,
  type: 'user',
})

const agentUse = (id: string, description: string): unknown =>
  assistant([{ id, input: { description, prompt: 'Count lines', subagent_type: 'general-purpose' }, name: 'Agent', type: 'tool_use' }], null)

// The name and input of a tool call, or the text of another block.
const describeBlock = (block: OutputBlock): string => {
  if (block.type === 'tool') {
    return `${block.name} ${block.input}`
  }
  return block.type === 'compact' ? block.summary : block.text
}

void test('keeps the tool calls and text of a subagent under its Agent tool call', () => {
  const state = apply([
    agentUse('agent-1', 'Count lines'),
    assistant([{ id: 'bash-1', input: { command: 'wc -l math.js' }, name: 'Bash', type: 'tool_use' }], 'agent-1'),
    toolResult('bash-1', '1 math.js', 'agent-1'),
    assistant([{ text: 'math.js has 1 line.', type: 'text' }], 'agent-1'),
    toolResult('agent-1', 'math.js has 1 line.', null),
    assistant([{ text: 'It has 1 line.', type: 'text' }], null),
  ])

  assert.deepEqual(
    state.blocks.map((block) => [block.type, block.parentToolUseId]),
    [
      ['tool', undefined],
      ['tool', 'agent-1'],
      ['text', 'agent-1'],
      ['text', undefined],
    ],
  )
  assert.equal(toolAt(state, 1).status, 'done')
  // The answer is the text of the main agent.
  assert.equal(state.output, '[Tool: Agent]\n\nIt has 1 line.')
})

void test('reports how long a subagent worked', () => {
  const state = apply(
    [
      agentUse('agent-1', 'Count lines'),
      assistant([{ id: 'read-1', input: { file_path: 'math.js' }, name: 'Read', type: 'tool_use' }], 'agent-1'),
      toolResult('read-1', 'export const add = 1', 'agent-1'),
      toolResult('agent-1', 'math.js has 1 line.', null),
    ],
    [1000, 2000, 3000, 10_500],
  )

  const agent = toolAt(state, 0)
  assert.equal(agent.durationMs, 9500)
  assert.equal(agent.status, 'done')
  // Other tools have no duration.
  assert.equal(toolAt(state, 1).durationMs, undefined)
})

void test('keeps a background subagent running until it reports that it finished', () => {
  const events = [
    agentUse('agent-1', 'Count lines'),
    {
      description: 'Count lines',
      is_backgrounded: true,
      subtype: 'task_started',
      task_id: 'task-1',
      tool_use_id: 'agent-1',
      type: 'system',
    },
    toolResult('agent-1', 'Async agent launched successfully.\nagentId: task-1', null),
    assistant([{ text: 'The subagent is still running.', type: 'text' }], null),
    assistant([{ id: 'read-1', input: { file_path: 'math.js' }, name: 'Read', type: 'tool_use' }], 'agent-1'),
    toolResult('read-1', 'export const add = 1', 'agent-1'),
  ]
  const running = apply(events)
  assert.equal(toolAt(running, 0).status, 'running')
  assert.equal(toolAt(running, 0).durationMs, undefined)

  const finished = apply([
    ...events,
    {
      status: 'completed',
      subtype: 'task_notification',
      summary: 'math.js has 1 line.',
      task_id: 'task-1',
      tool_use_id: 'agent-1',
      type: 'system',
      usage: { duration_ms: 9274, tool_uses: 1, total_tokens: 100 },
    },
  ])
  const agent = toolAt(finished, 0)
  assert.equal(agent.status, 'done')
  assert.equal(agent.durationMs, 9274)
  // The report of the subagent replaces the launch message.
  assert.equal(agent.result, 'math.js has 1 line.')
  assert.deepEqual(finished.backgroundAgentIds, [])
})

void test('shows a failed subagent tool call as failed and the Agent tool call with its own status', () => {
  const state = apply([
    agentUse('agent-1', 'Count lines'),
    assistant([{ id: 'bash-1', input: { command: 'wc -l math.js' }, name: 'Bash', type: 'tool_use' }], 'agent-1'),
    toolResult('bash-1', 'Permission to use Bash has been denied.', 'agent-1', true),
    toolResult('agent-1', 'Could not count the lines.', null),
  ])

  assert.equal(toolAt(state, 0).status, 'done')
  assert.equal(toolAt(state, 1).status, 'error')

  const failed = apply([
    agentUse('agent-1', 'Count lines'),
    {
      is_backgrounded: true,
      subtype: 'task_started',
      tool_use_id: 'agent-1',
      type: 'system',
    },
    toolResult('agent-1', 'Async agent launched successfully.', null),
    { status: 'failed', subtype: 'task_notification', summary: 'Agent failed.', tool_use_id: 'agent-1', type: 'system' },
  ])
  assert.equal(toolAt(failed, 0).status, 'error')
})

void test('groups interleaved partial messages of parallel subagents under the right Agent tool call', () => {
  const state = apply([
    agentUse('agent-1', 'First'),
    agentUse('agent-2', 'Second'),
    streamEvent({ message: { id: 'sub-1' }, type: 'message_start' }, 'agent-1'),
    streamEvent({ content_block: { text: '', type: 'text' }, index: 0, type: 'content_block_start' }, 'agent-1'),
    streamEvent({ message: { id: 'sub-2' }, type: 'message_start' }, 'agent-2'),
    streamEvent({ content_block: { text: '', type: 'text' }, index: 0, type: 'content_block_start' }, 'agent-2'),
    streamEvent({ delta: { text: 'one', type: 'text_delta' }, index: 0, type: 'content_block_delta' }, 'agent-1'),
    streamEvent({ delta: { text: 'two', type: 'text_delta' }, index: 0, type: 'content_block_delta' }, 'agent-2'),
    streamEvent({ message: { id: 'main-2' }, type: 'message_start' }),
    streamEvent({ content_block: { text: '', type: 'text' }, index: 0, type: 'content_block_start' }),
    streamEvent({ delta: { text: 'Waiting.', type: 'text_delta' }, index: 0, type: 'content_block_delta' }),
    streamEvent({ content_block: { id: 'read-1', input: {}, name: 'Read', type: 'tool_use' }, index: 1, type: 'content_block_start' }, 'agent-1'),
    streamEvent({ delta: { text: ' more', type: 'text_delta' }, index: 0, type: 'content_block_delta' }, 'agent-2'),
    streamEvent({ delta: { partial_json: '{"file_path":"a.js"}', type: 'input_json_delta' }, index: 1, type: 'content_block_delta' }, 'agent-1'),
    toolResult('read-1', 'a', 'agent-1'),
  ])

  assert.deepEqual(
    state.blocks.map((block) => [block.parentToolUseId, describeBlock(block)]),
    [
      [undefined, 'Agent {"description":"First","prompt":"Count lines","subagent_type":"general-purpose"}'],
      [undefined, 'Agent {"description":"Second","prompt":"Count lines","subagent_type":"general-purpose"}'],
      ['agent-1', 'one'],
      ['agent-2', 'two more'],
      [undefined, 'Waiting.'],
      ['agent-1', 'Read {"file_path":"a.js"}'],
    ],
  )
  assert.equal(toolAt(state, 5).status, 'done')
  assert.equal(state.output, '[Tool: Agent]\n\n[Tool: Agent]\n\nWaiting.')
})

void test('keeps the events of an unknown subagent without failing', () => {
  const state = apply([
    assistant([{ text: 'Orphan text', type: 'text' }], 'missing-agent'),
    assistant([{ id: 'bash-1', input: { command: 'ls' }, name: 'Bash', type: 'tool_use' }], 'missing-agent'),
    toolResult('bash-1', 'a.txt', 'missing-agent'),
    { status: 'completed', subtype: 'task_notification', tool_use_id: 'missing-agent', type: 'system' },
    { is_backgrounded: true, subtype: 'task_started', tool_use_id: 'missing-agent', type: 'system' },
  ])

  assert.deepEqual(
    state.blocks.map((block) => block.parentToolUseId),
    ['missing-agent', 'missing-agent'],
  )
  assert.equal(toolAt(state, 1).status, 'done')
})

void test('does not resume a fork at a message of a subagent', () => {
  const state = apply([
    assistant([{ text: 'Main', type: 'text' }], null, 'main-uuid'),
    assistant([{ text: 'Sub', type: 'text' }], 'agent-1', 'sub-uuid'),
  ])

  assert.equal(state.lastMessageId, 'main-uuid')
})

const backgroundStarted = (id: string): unknown => ({
  description: 'Count lines',
  is_backgrounded: true,
  subtype: 'task_started',
  task_id: `task-${id}`,
  tool_use_id: id,
  type: 'system',
})

const backgroundNotification = (id: string, status: string): unknown => ({
  status,
  subtype: 'task_notification',
  summary: 'Done.',
  task_id: `task-${id}`,
  tool_use_id: id,
  type: 'system',
})

void test('lists each background subagent until its own notification, so parallel agents keep the agents pill', () => {
  const events = [
    agentUse('agent-1', 'Count lines'),
    backgroundStarted('agent-1'),
    toolResult('agent-1', 'Async agent launched successfully.', null),
    agentUse('agent-2', 'Count words'),
    backgroundStarted('agent-2'),
    toolResult('agent-2', 'Async agent launched successfully.', null),
  ]
  const running = apply(events)
  assert.deepEqual(running.backgroundAgentIds, ['agent-1', 'agent-2'])

  const oneLeft = apply([...events, backgroundNotification('agent-1', 'completed')])
  assert.deepEqual(oneLeft.backgroundAgentIds, ['agent-2'])

  // A failed subagent also leaves the list.
  const noneLeft = apply([...events, backgroundNotification('agent-1', 'completed'), backgroundNotification('agent-2', 'failed')])
  assert.deepEqual(noneLeft.backgroundAgentIds, [])
})

void test('does not list an Agent tool call that runs in the foreground as a background agent', () => {
  const state = apply([
    agentUse('agent-1', 'Count lines'),
    toolResult('agent-1', 'Count lines of math.js', null),
    assistant([{ text: 'math.js has 1 line.', type: 'text' }], null),
  ])

  assert.deepEqual(state.backgroundAgentIds, [])
})
