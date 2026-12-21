// cspell:ignore autocompact

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getContextUsageArgs } from '../src/parts/ClaudeArgs/ClaudeArgs.ts'
import { getContextUsageRequest } from '../src/parts/GetContextUsageRequest/GetContextUsageRequest.ts'
import { getContextUsageResponse } from '../src/parts/GetContextUsageResponse/GetContextUsageResponse.ts'
import { maximumContextCategories, parseContextUsage } from '../src/parts/ParseContextUsage/ParseContextUsage.ts'

// A shortened get_context_usage control response of Claude CLI 2.1.353 for a
// resumed session. The grid of the terminal view is left out.
const contextUsage = {
  agents: [],
  autoCompactThreshold: 967_000,
  categories: [
    { color: 'promptBorder', id: 'system_prompt', kind: 'used', name: 'System prompt', tokens: 2242 },
    { color: 'inactive', id: 'system_tools', kind: 'used', name: 'System tools', tokens: 11_045 },
    { color: 'inactive', id: 'mcp_tools_deferred', isDeferred: true, kind: 'deferred', name: 'MCP tools (deferred)', tokens: 224 },
    { color: 'claude', id: 'memory_files', kind: 'used', name: 'Memory files', tokens: 365 },
    { color: 'warning', id: 'skills', kind: 'used', name: 'Skills', tokens: 7941 },
    { color: 'purple_FOR_SUBAGENTS_ONLY', id: 'messages', kind: 'used', name: 'Messages', tokens: 205 },
    { color: 'inactive', id: 'autocompact_buffer', kind: 'buffer', name: 'Autocompact buffer', tokens: 33_000 },
    { color: 'promptBorder', id: 'free_space', kind: 'free', name: 'Free space', tokens: 945_202 },
  ],
  gridRows: [[{ categoryName: 'System prompt', color: 'promptBorder', isFilled: true, percentage: 0, squareFullness: 0.4, tokens: 2242 }]],
  isAutoCompactEnabled: true,
  maxTokens: 1_000_000,
  model: 'claude-opus-5-5',
  percentage: 2,
  rawMaxTokens: 1_000_000,
  totalTokens: 21_798,
}

void test('reads the get_context_usage response', () => {
  assert.deepEqual(parseContextUsage(contextUsage), {
    categories: [
      { id: 'system_prompt', kind: 'used', name: 'System prompt', tokens: 2242 },
      { id: 'system_tools', kind: 'used', name: 'System tools', tokens: 11_045 },
      { id: 'mcp_tools_deferred', kind: 'deferred', name: 'MCP tools (deferred)', tokens: 224 },
      { id: 'memory_files', kind: 'used', name: 'Memory files', tokens: 365 },
      { id: 'skills', kind: 'used', name: 'Skills', tokens: 7941 },
      { id: 'messages', kind: 'used', name: 'Messages', tokens: 205 },
      { id: 'autocompact_buffer', kind: 'buffer', name: 'Autocompact buffer', tokens: 33_000 },
      { id: 'free_space', kind: 'free', name: 'Free space', tokens: 945_202 },
    ],
    error: '',
    maxTokens: 1_000_000,
    model: 'claude-opus-5-5',
    percentage: 2,
    totalTokens: 21_798,
  })
})

void test('skips malformed categories and counts', () => {
  assert.deepEqual(parseContextUsage(undefined), { categories: [], error: '', maxTokens: 0, model: '', percentage: 0, totalTokens: 0 })
  assert.deepEqual(
    parseContextUsage({
      categories: [null, 'skills', { tokens: 5 }, { name: '  ' }, { name: 'Odd\n name', tokens: -3 }, { id: 'x', name: 'X', tokens: NaN }],
      maxTokens: '400000',
      percentage: Infinity,
      totalTokens: -1,
    }),
    {
      categories: [
        { id: '', kind: '', name: 'Odd name', tokens: 0 },
        { id: 'x', kind: '', name: 'X', tokens: 0 },
      ],
      error: '',
      maxTokens: 0,
      model: '',
      percentage: 0,
      totalTokens: 0,
    },
  )
})

void test('computes a missing percentage and limits it and the categories', () => {
  assert.equal(parseContextUsage({ maxTokens: 400_000, totalTokens: 36_100 }).percentage, 9)
  assert.equal(parseContextUsage({ maxTokens: 400_000, percentage: 140, totalTokens: 560_000 }).percentage, 100)
  const categories = Array.from({ length: maximumContextCategories + 5 }, (_, index) => ({ name: `Category ${index}`, tokens: 1 }))
  assert.equal(parseContextUsage({ categories }).categories.length, maximumContextCategories)
})

void test('reads the control response of the get_context_usage request', () => {
  const event = { response: { request_id: 'context-usage', response: contextUsage, subtype: 'success' }, type: 'control_response' }
  assert.equal(getContextUsageResponse(event, 'context-usage')?.totalTokens, 21_798)
  // The response to the initialize request that precedes it is ignored.
  assert.equal(
    getContextUsageResponse({ ...event, response: { ...event.response, request_id: 'context-usage-initialize' } }, 'context-usage'),
    undefined,
  )
  assert.equal(getContextUsageResponse({ type: 'system' }, 'context-usage'), undefined)
})

void test('reads an error control response of the get_context_usage request', () => {
  assert.deepEqual(
    getContextUsageResponse(
      {
        response: { error: 'get_context_usage is not supported in this context', request_id: 'context-usage', subtype: 'error' },
        type: 'control_response',
      },
      'context-usage',
    ),
    { categories: [], error: 'get_context_usage is not supported in this context', maxTokens: 0, model: '', percentage: 0, totalTokens: 0 },
  )
  assert.equal(
    getContextUsageResponse({ response: { request_id: 'context-usage', subtype: 'error' }, type: 'control_response' }, 'context-usage')?.error,
    'The Claude CLI could not report its context usage.',
  )
})

void test('sends initialize before get_context_usage', () => {
  const lines = getContextUsageRequest('context-usage')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as unknown)
  assert.deepEqual(lines, [
    { request: { subtype: 'initialize' }, request_id: 'context-usage-initialize', type: 'control_request' },
    { request: { subtype: 'get_context_usage' }, request_id: 'context-usage', type: 'control_request' },
  ])
})

void test('resumes the session with the model of the chat without saving it', () => {
  assert.deepEqual(getContextUsageArgs({}), [
    '-p',
    '--input-format',
    'stream-json',
    '--output-format',
    'stream-json',
    '--verbose',
    '--no-session-persistence',
  ])
  assert.deepEqual(getContextUsageArgs({ model: 'opus', sessionId: 'session-7' }).slice(-4), ['--model', 'opus', '--resume', 'session-7'])
  assert.throws(() => getContextUsageArgs({ sessionId: '--help' }), { message: 'Invalid session id: --help' })
  assert.throws(() => getContextUsageArgs({ model: 'gpt' }), { message: 'Unknown model: gpt' })
})
