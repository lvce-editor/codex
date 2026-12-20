import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { StreamState } from '../src/parts/StreamJsonParser/StreamJsonParser.ts'
import { createStreamState } from '../src/parts/CreateStreamState/CreateStreamState.ts'
import { getPromptCacheInfo } from '../src/parts/GetPromptCacheInfo/GetPromptCacheInfo.ts'
import { getPromptCacheTtl } from '../src/parts/GetPromptCacheTtl/GetPromptCacheTtl.ts'
import { handleClaudeEvent } from '../src/parts/HandleClaudeEvent/HandleClaudeEvent.ts'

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
  const state = apply([{ is_error: true, result: 'Not logged in', type: 'result' }])

  assert.equal(state.isError, true)
  assert.equal(state.error, 'Not logged in')
})

void test('ignores malformed events', () => {
  const state = apply([null, 'text', [], { event: 1, type: 'stream_event' }])

  assert.deepEqual(state, createStreamState())
})

void test('collects text and tool calls as separate blocks', () => {
  const state = apply([
    streamEvent({ message: { id: 'message-1' }, type: 'message_start' }),
    streamEvent({
      content_block: { text: '', type: 'text' },
      index: 0,
      type: 'content_block_start',
    }),
    streamEvent({
      delta: { text: 'Listing files', type: 'text_delta' },
      index: 0,
      type: 'content_block_delta',
    }),
    streamEvent({
      content_block: {
        id: 'tool-1',
        input: {},
        name: 'Bash',
        type: 'tool_use',
      },
      index: 1,
      type: 'content_block_start',
    }),
    streamEvent({
      delta: { partial_json: '{"command":', type: 'input_json_delta' },
      index: 1,
      type: 'content_block_delta',
    }),
    streamEvent({
      delta: { partial_json: '"ls"}', type: 'input_json_delta' },
      index: 1,
      type: 'content_block_delta',
    }),
    {
      message: {
        content: [
          {
            content: [{ text: 'a.txt', type: 'text' }],
            tool_use_id: 'tool-1',
            type: 'tool_result',
          },
        ],
        role: 'user',
      },
      type: 'user',
    },
    streamEvent({ message: { id: 'message-2' }, type: 'message_start' }),
    streamEvent({
      content_block: { text: '', type: 'text' },
      index: 0,
      type: 'content_block_start',
    }),
    streamEvent({
      delta: { text: 'Done', type: 'text_delta' },
      index: 0,
      type: 'content_block_delta',
    }),
  ])

  assert.deepEqual(state.blocks, [
    { text: 'Listing files', type: 'text' },
    {
      id: 'tool-1',
      input: '{"command":"ls"}',
      name: 'Bash',
      result: 'a.txt',
      status: 'done',
      type: 'tool',
    },
    { text: 'Done', type: 'text' },
  ])
})

void test('marks failed tool calls and reads complete messages', () => {
  const state = apply([
    {
      message: {
        content: [
          {
            id: 'tool-2',
            input: { file_path: '/a.ts' },
            name: 'Read',
            type: 'tool_use',
          },
        ],
        id: 'message-3',
      },
      type: 'assistant',
    },
    {
      message: {
        content: [
          {
            content: 'File does not exist.',
            is_error: true,
            tool_use_id: 'tool-2',
            type: 'tool_result',
          },
        ],
      },
      type: 'user',
    },
  ])

  assert.deepEqual(state.blocks, [
    {
      id: 'tool-2',
      input: '{"file_path":"/a.ts"}',
      name: 'Read',
      result: 'File does not exist.',
      status: 'error',
      type: 'tool',
    },
  ])
})

void test('records the prompt cache lifetime and the latest cache use', () => {
  const state = apply([
    streamEvent({
      message: {
        id: 'message-1',
        usage: {
          cache_creation: {
            ephemeral_1h_input_tokens: 1200,
            ephemeral_5m_input_tokens: 0,
          },
          cache_creation_input_tokens: 1200,
          cache_read_input_tokens: 0,
        },
      },
      type: 'message_start',
    }),
  ])
  const later = handleClaudeEvent(
    state,
    streamEvent({
      message: {
        id: 'message-2',
        usage: { cache_creation_input_tokens: 0, cache_read_input_tokens: 900 },
      },
      type: 'message_start',
    }),
    5000,
  )

  assert.equal(state.promptCacheTtlSeconds, 3600)
  // A read without cache writes keeps the lifetime reported before.
  assert.equal(later.promptCacheTtlSeconds, 3600)
  assert.equal(later.promptCacheUsedAt, 5000)
  assert.deepEqual(getPromptCacheInfo(later, 8000), {
    ageMs: 3000,
    ttlSeconds: 3600,
  })
})

void test('reads the prompt cache usage of complete assistant messages', () => {
  const state = handleClaudeEvent(
    createStreamState(),
    {
      message: {
        content: [{ text: 'Hi', type: 'text' }],
        id: 'message-1',
        usage: {
          cache_creation: { ephemeral_5m_input_tokens: 300 },
          cache_creation_input_tokens: 300,
        },
      },
      type: 'assistant',
    },
    1000,
  )

  assert.deepEqual(getPromptCacheInfo(state, 1000), {
    ageMs: 0,
    ttlSeconds: 300,
  })
})

void test('reports no prompt cache when no response used it', () => {
  const state = handleClaudeEvent(
    createStreamState(),
    streamEvent({
      message: { id: 'message-1', usage: { input_tokens: 10 } },
      type: 'message_start',
    }),
    1000,
  )

  assert.equal(getPromptCacheInfo(state, 2000), null)
  assert.equal(getPromptCacheTtl(undefined), -1)
  assert.equal(getPromptCacheTtl({ cache_read_input_tokens: 5 }), 0)
})

// Trimmed from `claude -p --input-format stream-json` 2.1.347 for a /usage
// prompt. The CLI answers its own commands with a synthetic message without
// asking the model.
void test('shows the reply of a CLI command like /usage', () => {
  const text = 'Current week (all models): 60% used · resets Dec 22, 1pm (UTC)\nCurrent week (Fable): 90% used · resets Dec 22, 1pm (UTC)'
  const zeroUsage = {
    cache_creation: {
      ephemeral_1h_input_tokens: 0,
      ephemeral_5m_input_tokens: 0,
    },
    cache_creation_input_tokens: 0,
    cache_read_input_tokens: 0,
    input_tokens: 0,
    output_tokens: 0,
  }
  const state = apply([
    {
      command_uuid: 'prompt-1',
      session_id: 'session-1',
      state: 'started',
      type: 'command_lifecycle',
    },
    { session_id: 'session-1', subtype: 'init', type: 'system' },
    {
      message: {
        content: [{ text, type: 'text' }],
        id: 'local-1',
        model: '<synthetic>',
        role: 'assistant',
        stop_reason: 'end_turn',
        type: 'message',
        usage: zeroUsage,
      },
      parent_tool_use_id: null,
      session_id: 'session-1',
      type: 'assistant',
      uuid: 'reply-1',
    },
    {
      is_error: false,
      num_turns: 0,
      result: text,
      session_id: 'session-1',
      subtype: 'success',
      total_cost_usd: 0,
      type: 'result',
      usage: zeroUsage,
    },
    {
      command_uuid: 'prompt-1',
      session_id: 'session-1',
      state: 'completed',
      type: 'command_lifecycle',
    },
  ])

  assert.equal(state.output, text)
  assert.deepEqual(state.blocks, [{ text, type: 'text' }])
  assert.equal(state.error, '')
  assert.equal(state.isError, false)
  assert.equal(getPromptCacheInfo(state, Date.now()), null)
})

void test('remembers the model that the init event reports', () => {
  assert.equal(apply([{ session_id: 'session-1', subtype: 'init', type: 'system' }]).model, '')
  assert.equal(apply([{ model: 'claude-opus-5-5', session_id: 'session-1', subtype: 'init', type: 'system' }]).model, 'claude-opus-5-5')
  // Other system events and an init event without a model keep the model.
  const state = apply([
    { model: 'claude-haiku-5-5', session_id: 'session-1', subtype: 'init', type: 'system' },
    { model: 'other', subtype: 'task_started', tool_use_id: 'tool-1', type: 'system' },
    { session_id: 'session-1', subtype: 'init', type: 'system' },
  ])
  assert.equal(state.model, 'claude-haiku-5-5')
  assert.equal(apply([{ model: 42, subtype: 'init', type: 'system' }]).model, '')
})

void test('remembers whether the init event reports fast mode', () => {
  assert.equal(apply([{ session_id: 'session-1', subtype: 'init', type: 'system' }]).fastModeState, '')
  const on = apply([{ fast_mode_state: 'on', model: 'claude-opus-5-5', session_id: 'session-1', subtype: 'init', type: 'system' }])
  assert.equal(on.fastModeState, 'on')
  assert.equal(on.model, 'claude-opus-5-5')
  // A model without fast mode reports it off; an init event without it keeps it.
  const off = apply([
    { fast_mode_state: 'off', model: 'claude-haiku-5-5', session_id: 'session-1', subtype: 'init', type: 'system' },
    { session_id: 'session-1', subtype: 'init', type: 'system' },
  ])
  assert.equal(off.fastModeState, 'off')
  assert.equal(off.model, 'claude-haiku-5-5')
})
