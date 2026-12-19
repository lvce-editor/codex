import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getScriptedLines } from '../src/parts/GetScriptedLines/GetScriptedLines.ts'

void test('writes each event as a line with the session', () => {
  assert.deepEqual(getScriptedLines([{ type: 'a' }, 'raw'], 'session-1', 5), [
    { delayMs: 5, line: JSON.stringify({ session_id: 'session-1', type: 'a' }) },
    { delayMs: 5, line: 'raw' },
  ])
})

void test('a mock_pause event delays the next line and writes nothing', () => {
  assert.deepEqual(getScriptedLines([{ type: 'a' }, { delay_ms: 3000, type: 'mock_pause' }, { type: 'b' }, { type: 'c' }], 'session-1', 10), [
    { delayMs: 10, line: JSON.stringify({ session_id: 'session-1', type: 'a' }) },
    { delayMs: 3010, line: JSON.stringify({ session_id: 'session-1', type: 'b' }) },
    { delayMs: 10, line: JSON.stringify({ session_id: 'session-1', type: 'c' }) },
  ])
})

void test('a mock_pause event without a valid delay adds no delay', () => {
  assert.deepEqual(getScriptedLines([{ type: 'mock_pause' }, { delay_ms: -1, type: 'mock_pause' }, { type: 'a' }], 'session-1', 0), [
    { delayMs: 0, line: JSON.stringify({ session_id: 'session-1', type: 'a' }) },
  ])
})
