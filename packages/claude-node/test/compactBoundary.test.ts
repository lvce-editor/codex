import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { JsonRecord, StreamState } from '../src/parts/StreamJsonParser/StreamJsonParser.ts'
import { createStreamState } from '../src/parts/CreateStreamState/CreateStreamState.ts'
import { getSessionEntries } from '../src/parts/GetSessionEntries/GetSessionEntries.ts'
import { handleClaudeEvent } from '../src/parts/HandleClaudeEvent/HandleClaudeEvent.ts'

const apply = (events: readonly unknown[]): StreamState => {
  let state = createStreamState()
  for (const event of events) {
    state = handleClaudeEvent(state, event, 1000)
  }
  return state
}

const boundary = (trigger: string, preTokens: number): unknown => ({
  compact_metadata: { pre_tokens: preTokens, trigger },
  subtype: 'compact_boundary',
  type: 'system',
  uuid: 'boundary-1',
})

const summary = (content: unknown): unknown => ({ isCompactSummary: true, message: { content, role: 'user' }, type: 'user', uuid: 'summary-1' })

void test('adds a compact block for the compact_boundary event of the stream', () => {
  const state = apply([boundary('manual', 36_000)])
  assert.deepEqual(state.blocks, [{ preTokens: 36_000, summary: '', trigger: 'manual', type: 'compact' }])
})

void test('adds the summary of the compaction to its block', () => {
  const state = apply([boundary('auto', 1200), summary([{ text: '  Summary of the chat.  ', type: 'text' }])])
  assert.deepEqual(state.blocks, [{ preTokens: 1200, summary: 'Summary of the chat.', trigger: 'auto', type: 'compact' }])
})

void test('reads the metadata as a session transcript saves it', () => {
  const state = apply([
    { compactMetadata: { preTokens: 545_164, trigger: 'auto' }, subtype: 'compact_boundary', type: 'system' },
    summary('Summary.'),
  ])
  assert.deepEqual(state.blocks, [{ preTokens: 545_164, summary: 'Summary.', trigger: 'auto', type: 'compact' }])
})

void test('leaves out an unknown trigger and missing token count', () => {
  const state = apply([{ compact_metadata: { pre_tokens: 'many', trigger: 'other' }, subtype: 'compact_boundary', type: 'system' }])
  assert.deepEqual(state.blocks, [{ preTokens: 0, summary: '', trigger: '', type: 'compact' }])
})

void test('adds a compact block without metadata', () => {
  const state = apply([{ subtype: 'compact_boundary', type: 'system' }])
  assert.deepEqual(state.blocks, [{ preTokens: 0, summary: '', trigger: '', type: 'compact' }])
})

void test('ignores a compact summary without a compaction', () => {
  const state = apply([summary('Summary.')])
  assert.deepEqual(state.blocks, [])
})

void test('keeps the first summary of a compaction', () => {
  const state = apply([boundary('manual', 100), summary('First.'), summary('Second.')])
  assert.deepEqual(
    state.blocks.map((block) => (block.type === 'compact' ? block.summary : '')),
    ['First.'],
  )
})

void test('does not show the compact summary as a tool result or prompt', () => {
  const state = apply([boundary('manual', 100), summary('Summary.')])
  assert.equal(state.output, '')
  assert.equal(state.blocks.length, 1)
})

const record = (value: JsonRecord): JsonRecord => value

void test('shows a manual compaction of a saved session in its /compact turn', () => {
  // The transcript saves the compaction before the /compact prompt.
  const records = [
    record({ message: { content: 'Hello', role: 'user' }, parentUuid: null, type: 'user', uuid: 'u1' }),
    record({
      message: { content: [{ text: 'Hi!', type: 'text' }], id: 'm1', role: 'assistant' },
      parentUuid: 'u1',
      type: 'assistant',
      uuid: 'a1',
    }),
    record({
      compactMetadata: { preTokens: 36_104, trigger: 'manual' },
      logicalParentUuid: 'a1',
      parentUuid: null,
      subtype: 'compact_boundary',
      type: 'system',
      uuid: 'c1',
    }),
    record({ isCompactSummary: true, message: { content: 'Summary.', role: 'user' }, parentUuid: 'c1', type: 'user', uuid: 's1' }),
    record({
      isMeta: true,
      message: { content: '<local-command-caveat>Caveat</local-command-caveat>', role: 'user' },
      parentUuid: 's1',
      type: 'user',
      uuid: 'meta1',
    }),
    record({
      message: {
        content: '<command-name>/compact</command-name>\n<command-message>compact</command-message>\n<command-args></command-args>',
        role: 'user',
      },
      parentUuid: 'meta1',
      type: 'user',
      uuid: 'u2',
    }),
    record({
      message: { content: '<local-command-stdout>Compacted </local-command-stdout>', role: 'user' },
      parentUuid: 'u2',
      type: 'user',
      uuid: 'u3',
    }),
  ]
  const entries = getSessionEntries(records, 'session-1')
  assert.deepEqual(
    entries.map((entry) => [entry.prompt, entry.blocks.map((block) => block.type)]),
    [
      ['Hello', ['text']],
      ['/compact', ['compact']],
    ],
  )
  assert.deepEqual(entries[1].blocks[0], { preTokens: 36_104, summary: 'Summary.', trigger: 'manual', type: 'compact' })
})

void test('shows an automatic compaction of a saved session before the reply that it continues', () => {
  const records = [
    record({ message: { content: 'Fix it', role: 'user' }, parentUuid: null, type: 'user', uuid: 'u1' }),
    record({
      message: { content: [{ id: 'tool-1', input: {}, name: 'Read', type: 'tool_use' }], id: 'm1', role: 'assistant' },
      parentUuid: 'u1',
      type: 'assistant',
      uuid: 'a1',
    }),
    record({
      message: { content: [{ content: 'file', tool_use_id: 'tool-1', type: 'tool_result' }], role: 'user' },
      parentUuid: 'a1',
      type: 'user',
      uuid: 'r1',
    }),
    record({
      compactMetadata: { preTokens: 167_000, trigger: 'auto' },
      logicalParentUuid: 'r1',
      parentUuid: null,
      subtype: 'compact_boundary',
      type: 'system',
      uuid: 'c1',
    }),
    record({ isCompactSummary: true, message: { content: 'Summary.', role: 'user' }, parentUuid: 'c1', type: 'user', uuid: 's1' }),
    record({
      message: { content: [{ text: 'Fixed.', type: 'text' }], id: 'm2', role: 'assistant' },
      parentUuid: 's1',
      type: 'assistant',
      uuid: 'a2',
    }),
  ]
  const entries = getSessionEntries(records, 'session-1')
  assert.deepEqual(
    entries.map((entry) => [entry.prompt, entry.blocks.map((block) => block.type)]),
    [['Fix it', ['tool', 'compact', 'text']]],
  )
})

void test('shows a compaction at the end of a saved session in the latest turn', () => {
  const records = [
    record({ message: { content: 'Hello', role: 'user' }, parentUuid: null, type: 'user', uuid: 'u1' }),
    record({
      compactMetadata: { preTokens: 10, trigger: 'auto' },
      logicalParentUuid: 'u1',
      parentUuid: null,
      subtype: 'compact_boundary',
      type: 'system',
      uuid: 'c1',
    }),
    record({ isCompactSummary: true, message: { content: 'Summary.', role: 'user' }, parentUuid: 'c1', type: 'user', uuid: 's1' }),
  ]
  const entries = getSessionEntries(records, 'session-1')
  assert.deepEqual(
    entries.map((entry) => entry.blocks),
    [[{ preTokens: 10, summary: 'Summary.', trigger: 'auto', type: 'compact' }]],
  )
})
