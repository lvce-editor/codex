import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ThinkingBlock } from '../src/parts/ClaudeTypes/ClaudeTypes.ts'
import type { StreamState } from '../src/parts/StreamJsonParser/StreamJsonParser.ts'
import { createStreamState } from '../src/parts/CreateStreamState/CreateStreamState.ts'
import { handleClaudeEvent } from '../src/parts/HandleClaudeEvent/HandleClaudeEvent.ts'

const streamEvent = (event: Readonly<Record<string, unknown>>, parentToolUseId?: string): unknown => ({
  event,
  ...(parentToolUseId && { parent_tool_use_id: parentToolUseId }),
  session_id: 'session-1',
  type: 'stream_event',
})

type TimedEvent = readonly [number, unknown]

// Applies events in order, each at its own time in milliseconds.
const applyAt = (events: readonly TimedEvent[]): StreamState => {
  let state = createStreamState()
  for (const [now, event] of events) {
    state = handleClaudeEvent(state, event, now)
  }
  return state
}

const thinkingBlocks = (state: StreamState): readonly ThinkingBlock[] =>
  state.blocks.filter((block): block is ThinkingBlock => block.type === 'thinking')

void test('streams thinking into a thinking block that is not part of the answer', () => {
  const state = applyAt([
    [1000, streamEvent({ message: { id: 'message-1' }, type: 'message_start' })],
    [1000, streamEvent({ content_block: { signature: '', thinking: '', type: 'thinking' }, index: 0, type: 'content_block_start' })],
    [1100, streamEvent({ delta: { thinking: 'Weigh ', type: 'thinking_delta' }, index: 0, type: 'content_block_delta' })],
    [1200, streamEvent({ delta: { thinking: 'the options.', type: 'thinking_delta' }, index: 0, type: 'content_block_delta' })],
    [1300, streamEvent({ delta: { signature: 'sig', type: 'signature_delta' }, index: 0, type: 'content_block_delta' })],
    [3000, streamEvent({ index: 0, type: 'content_block_stop' })],
    [3000, streamEvent({ content_block: { text: '', type: 'text' }, index: 1, type: 'content_block_start' })],
    [3100, streamEvent({ delta: { text: 'Answer.', type: 'text_delta' }, index: 1, type: 'content_block_delta' })],
  ])

  assert.deepEqual(thinkingBlocks(state), [
    {
      durationMs: 2000,
      redacted: false,
      startedAt: 1000,
      streaming: false,
      text: 'Weigh the options.',
      type: 'thinking',
    },
  ])
  assert.equal(state.blocks.length, 2)
  assert.equal(state.output, 'Answer.')
})

void test('keeps a thinking block streaming until its content block stops', () => {
  const state = applyAt([
    [1000, streamEvent({ message: { id: 'message-1' }, type: 'message_start' })],
    [1000, streamEvent({ content_block: { thinking: '', type: 'thinking' }, index: 0, type: 'content_block_start' })],
    [1500, streamEvent({ delta: { thinking: 'Hmm', type: 'thinking_delta' }, index: 0, type: 'content_block_delta' })],
  ])

  assert.deepEqual(thinkingBlocks(state), [
    {
      redacted: false,
      startedAt: 1000,
      streaming: true,
      text: 'Hmm',
      type: 'thinking',
    },
  ])
  assert.equal(state.output, '')
})

void test('adds a redacted thinking block without text', () => {
  const state = applyAt([
    [1000, streamEvent({ message: { id: 'message-1' }, type: 'message_start' })],
    [1000, streamEvent({ content_block: { data: 'opaque', type: 'redacted_thinking' }, index: 0, type: 'content_block_start' })],
    [1250, streamEvent({ index: 0, type: 'content_block_stop' })],
  ])

  assert.deepEqual(thinkingBlocks(state), [
    {
      durationMs: 250,
      redacted: true,
      startedAt: 1000,
      streaming: false,
      text: '',
      type: 'thinking',
    },
  ])
})

void test('keeps the partial thinking of a stopped message as streaming', () => {
  const state = applyAt([
    [1000, streamEvent({ message: { id: 'message-1' }, type: 'message_start' })],
    [1000, streamEvent({ content_block: { thinking: '', type: 'thinking' }, index: 0, type: 'content_block_start' })],
    [1100, streamEvent({ delta: { thinking: 'Partial', type: 'thinking_delta' }, index: 0, type: 'content_block_delta' })],
  ])

  assert.equal(thinkingBlocks(state).length, 1)
  assert.equal(thinkingBlocks(state)[0].text, 'Partial')
  assert.equal(thinkingBlocks(state)[0].streaming, true)
  assert.equal(thinkingBlocks(state)[0].durationMs, undefined)
})

void test('reads thinking of a complete assistant message without streaming state', () => {
  const state = applyAt([
    [
      2000,
      {
        message: {
          content: [
            { signature: 'sig', thinking: 'Full thought.', type: 'thinking' },
            { text: 'Answer.', type: 'text' },
          ],
          id: 'message-2',
        },
        type: 'assistant',
      },
    ],
  ])

  assert.deepEqual(thinkingBlocks(state), [
    {
      redacted: false,
      startedAt: 2000,
      streaming: false,
      text: 'Full thought.',
      type: 'thinking',
    },
  ])
  assert.equal(state.output, 'Answer.')
})

void test('reads redacted thinking of a complete assistant message', () => {
  const state = applyAt([[2000, { message: { content: [{ data: 'opaque', type: 'redacted_thinking' }], id: 'message-3' }, type: 'assistant' }]])

  assert.deepEqual(thinkingBlocks(state), [
    {
      redacted: true,
      startedAt: 2000,
      streaming: false,
      text: '',
      type: 'thinking',
    },
  ])
})

void test('keeps the order of two thinking blocks around a tool call', () => {
  const state = applyAt([
    [1000, streamEvent({ message: { id: 'message-1' }, type: 'message_start' })],
    [1000, streamEvent({ content_block: { thinking: '', type: 'thinking' }, index: 0, type: 'content_block_start' })],
    [1100, streamEvent({ delta: { thinking: 'First', type: 'thinking_delta' }, index: 0, type: 'content_block_delta' })],
    [1200, streamEvent({ index: 0, type: 'content_block_stop' })],
    [1200, streamEvent({ content_block: { id: 'tool-1', input: {}, name: 'Read', type: 'tool_use' }, index: 1, type: 'content_block_start' })],
    [1300, streamEvent({ content_block: { thinking: '', type: 'thinking' }, index: 2, type: 'content_block_start' })],
    [1400, streamEvent({ delta: { thinking: 'Second', type: 'thinking_delta' }, index: 2, type: 'content_block_delta' })],
    [1500, streamEvent({ index: 2, type: 'content_block_stop' })],
  ])

  assert.deepEqual(
    state.blocks.map((block) => block.type),
    ['thinking', 'tool', 'thinking'],
  )
  assert.deepEqual(
    thinkingBlocks(state).map((block) => [block.text, block.durationMs]),
    [
      ['First', 200],
      ['Second', 200],
    ],
  )
})

void test('gives thinking of a subagent its own block with the parent tool call', () => {
  const state = applyAt([
    [1000, streamEvent({ message: { id: 'sub-1' }, type: 'message_start' }, 'agent-1')],
    [1000, streamEvent({ content_block: { thinking: '', type: 'thinking' }, index: 0, type: 'content_block_start' }, 'agent-1')],
    [1100, streamEvent({ delta: { thinking: 'Sub thought', type: 'thinking_delta' }, index: 0, type: 'content_block_delta' }, 'agent-1')],
    [1600, streamEvent({ index: 0, type: 'content_block_stop' }, 'agent-1')],
  ])

  assert.deepEqual(thinkingBlocks(state), [
    {
      durationMs: 600,
      parentToolUseId: 'agent-1',
      redacted: false,
      startedAt: 1000,
      streaming: false,
      text: 'Sub thought',
      type: 'thinking',
    },
  ])
  assert.equal(state.output, '')
})
