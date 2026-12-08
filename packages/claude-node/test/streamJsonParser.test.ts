import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  createStreamState,
  handleClaudeEvent,
  type StreamState,
} from '../src/parts/StreamJsonParser/StreamJsonParser.ts'

const apply = (events: readonly unknown[]): StreamState => {
  let state = createStreamState()
  for (const event of events) {
    state = handleClaudeEvent(state, event)
  }
  return state
}

const streamEvent = (event: Readonly<Record<string, unknown>>): unknown => ({
  event,
  session_id: 'session-1',
  type: 'stream_event',
})

void test('collects streamed text and the session id', () => {
  const state = apply([
    { session_id: 'session-1', subtype: 'init', type: 'system' },
    streamEvent({ message: { id: 'message-1' }, type: 'message_start' }),
    streamEvent({
      content_block: { text: '', type: 'text' },
      type: 'content_block_start',
    }),
    streamEvent({
      delta: { text: 'Hello', type: 'text_delta' },
      type: 'content_block_delta',
    }),
    streamEvent({
      delta: { text: ' world', type: 'text_delta' },
      type: 'content_block_delta',
    }),
    {
      message: {
        content: [{ text: 'Hello world', type: 'text' }],
        id: 'message-1',
      },
      type: 'assistant',
    },
    { is_error: false, result: 'Hello world', type: 'result' },
  ])

  assert.equal(state.output, 'Hello world')
  assert.equal(state.sessionId, 'session-1')
  assert.equal(state.isError, false)
})

void test('separates text blocks and shows tool use', () => {
  const state = apply([
    streamEvent({
      content_block: { text: 'Let me check.', type: 'text' },
      type: 'content_block_start',
    }),
    streamEvent({
      content_block: { id: 'tool-1', name: 'Bash', type: 'tool_use' },
      type: 'content_block_start',
    }),
    streamEvent({
      delta: { partial_json: '{"command"', type: 'input_json_delta' },
      type: 'content_block_delta',
    }),
    streamEvent({
      content_block: { text: 'Done.', type: 'text' },
      type: 'content_block_start',
    }),
  ])

  assert.equal(state.output, 'Let me check.\n\n[Tool: Bash]\n\nDone.')
})

void test('uses complete assistant messages when partial messages are missing', () => {
  const state = apply([
    {
      message: {
        content: [{ text: 'Complete answer', type: 'text' }],
        id: 'message-2',
      },
      type: 'assistant',
    },
  ])

  assert.equal(state.output, 'Complete answer')
})

void test('reports error results', () => {
  const state = apply([
    { is_error: true, result: 'Not logged in', type: 'result' },
  ])

  assert.equal(state.isError, true)
  assert.equal(state.error, 'Not logged in')
})

void test('ignores malformed events', () => {
  const state = apply([null, 'text', [], { event: 1, type: 'stream_event' }])

  assert.deepEqual(state, createStreamState())
})
