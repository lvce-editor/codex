import assert from 'node:assert/strict'
import { test } from 'node:test'
import { appendLog, appendLogLine } from '../src/parts/AppendLog/AppendLog.ts'

void test('appends chunks as they are, also in the middle of a line', () => {
  assert.equal(appendLog(appendLog('', 'Invalid '), 'API key\n'), 'Invalid API key\n')
})

void test('ignores empty output', () => {
  assert.equal(appendLog('warning\n', ''), 'warning\n')
})

void test('keeps only the newest characters', () => {
  assert.equal(appendLog('one two', ' three', 9), 'two three')
})

void test('starts a line of its own after output without a final line break', () => {
  assert.equal(
    appendLogLine('Invalid API key', 'Claude Code process exited with code 1.'),
    'Invalid API key\nClaude Code process exited with code 1.\n',
  )
  assert.equal(appendLogLine('Invalid API key\n', 'exited'), 'Invalid API key\nexited\n')
  assert.equal(appendLogLine('', 'exited'), 'exited\n')
})
