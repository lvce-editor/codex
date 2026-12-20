import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { StreamState } from '../src/parts/StreamJsonParser/StreamJsonParser.ts'
import { createStreamState } from '../src/parts/CreateStreamState/CreateStreamState.ts'
import { getContextUsageInfo } from '../src/parts/GetContextUsageInfo/GetContextUsageInfo.ts'
import { getModelContextWindow } from '../src/parts/GetModelContextWindow/GetModelContextWindow.ts'
import { handleClaudeEvent } from '../src/parts/HandleClaudeEvent/HandleClaudeEvent.ts'

const apply = (events: readonly unknown[]): StreamState => {
  let state = createStreamState()
  for (const event of events) {
    state = handleClaudeEvent(state, event)
  }
  return state
}

const usage = { cache_creation_input_tokens: 2000, cache_read_input_tokens: 30_000, input_tokens: 5, output_tokens: 1 }

const messageStart = (messageUsage: unknown, parent: string | null = null): unknown => ({
  event: { message: { id: 'message-1', usage: messageUsage }, type: 'message_start' },
  parent_tool_use_id: parent,
  type: 'stream_event',
})

const result = (modelUsage: unknown, isError = false): unknown => ({
  is_error: isError,
  modelUsage,
  result: 'Done',
  subtype: isError ? 'error_during_execution' : 'success',
  type: 'result',
})

void test('has no context usage before a request reports it', () => {
  assert.equal(getContextUsageInfo(createStreamState()), null)
})

void test('reads the tokens of the main agent from the start of a streamed message', () => {
  const state = apply([messageStart(usage)])
  assert.deepEqual(getContextUsageInfo(state), { contextWindow: 0, maxOutputTokens: 0, usedTokens: 32_006 })
})

void test('reads the final tokens of a complete assistant message, also when it was streamed', () => {
  const state = apply([
    messageStart(usage),
    {
      message: { content: [{ text: 'Hi', type: 'text' }], id: 'message-1', usage: { ...usage, output_tokens: 400 } },
      parent_tool_use_id: null,
      type: 'assistant',
    },
  ])
  assert.equal(state.contextTokens, 32_405)
  // The streamed message is not added twice.
  assert.equal(state.blocks.length, 0)
})

void test('ignores the tokens of subagents and usage without input tokens', () => {
  assert.equal(apply([messageStart(usage, 'agent-1')]).contextTokens, -1)
  assert.equal(apply([{ message: { content: [], id: 'message-2', usage }, parent_tool_use_id: 'agent-1', type: 'assistant' }]).contextTokens, -1)
  assert.equal(apply([messageStart({ output_tokens: 10 })]).contextTokens, -1)
  assert.equal(apply([messageStart(undefined)]).contextTokens, -1)
})

void test('starts with an empty context after a compaction', () => {
  const state = apply([
    messageStart(usage),
    { compact_metadata: { pre_tokens: 32_006, trigger: 'manual' }, subtype: 'compact_boundary', type: 'system' },
  ])
  assert.equal(state.contextTokens, 0)
})

void test('reads the context window of the answering model from the result', () => {
  const state = apply([
    { model: 'claude-opus-5-5', session_id: 'session-1', subtype: 'init', type: 'system' },
    messageStart(usage),
    result({
      'claude-haiku-5-5': { contextWindow: 400_000, maxOutputTokens: 8000 },
      'claude-opus-5-5': { contextWindow: 200_000, maxOutputTokens: 32_000 },
    }),
  ])
  assert.deepEqual(getContextUsageInfo(state), { contextWindow: 200_000, maxOutputTokens: 32_000, usedTokens: 32_006 })
  // A failed turn reports the context window too.
  const failed = apply([result({ 'claude-opus-5-5': { contextWindow: 1_000_000 } }, true)])
  assert.deepEqual(getContextUsageInfo(failed), { contextWindow: 1_000_000, maxOutputTokens: 0, usedTokens: -1 })
  assert.equal(failed.isError, true)
})

void test('picks the largest context window without an entry of the model', () => {
  assert.deepEqual(
    getModelContextWindow(
      {
        a: { contextWindow: 200_000, maxOutputTokens: 32_000 },
        b: { contextWindow: 1_000_000, maxOutputTokens: 64_000 },
        c: { contextWindow: 0 },
        d: null,
      },
      'unknown',
    ),
    { contextWindow: 1_000_000, maxOutputTokens: 64_000 },
  )
  assert.equal(getModelContextWindow(undefined, ''), undefined)
  assert.equal(getModelContextWindow({ a: { contextWindow: '200000' } }, ''), undefined)
  assert.equal(getModelContextWindow([], ''), undefined)
})
