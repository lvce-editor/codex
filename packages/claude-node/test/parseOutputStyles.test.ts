// cspell:ignore ultracode

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getClaudeArgs } from '../src/parts/ClaudeArgs/ClaudeArgs.ts'
import { getCommandsErrorList, getCommandsResponse } from '../src/parts/GetCommandsResponse/GetCommandsResponse.ts'
import { getMockCommandsOutput } from '../src/parts/GetMockCommandsOutput/GetMockCommandsOutput.ts'
import { getSessionConfig } from '../src/parts/GetSessionConfig/GetSessionConfig.ts'
import { parseOutputStyles } from '../src/parts/ParseOutputStyles/ParseOutputStyles.ts'

void test('reads the output styles of the initialize response of Claude CLI 2.1.353', () => {
  assert.deepEqual(parseOutputStyles(['default', 'Proactive', 'Concise', 'Explanatory', 'Learning']), [
    'default',
    'Proactive',
    'Concise',
    'Explanatory',
    'Learning',
  ])
})

void test('skips entries that are not names and lists each name once', () => {
  assert.deepEqual(parseOutputStyles(['  Explanatory ', '', 42, null, 'Explanatory', { name: 'x' }, 'Learning']), ['Explanatory', 'Learning'])
})

void test('returns no styles when the response has none', () => {
  assert.deepEqual(parseOutputStyles(undefined), [])
  assert.deepEqual(parseOutputStyles('default'), [])
})

void test('reads the current output style and the styles of a control response', () => {
  const output = getMockCommandsOutput(
    { outputStyle: 'default', outputStyles: ['default', 'Explanatory'] },
    '{"type":"control_request","request_id":"list-commands","request":{"subtype":"initialize"}}',
  )
  const event = JSON.parse(output || '{}')
  assert.deepEqual(getCommandsResponse(event, 'list-commands'), {
    commands: [],
    error: '',
    models: [],
    outputStyle: 'default',
    outputStyles: ['default', 'Explanatory'],
  })
})

void test('has no output styles without a control response', () => {
  assert.deepEqual(getCommandsErrorList('failed'), {
    commands: [],
    error: 'failed',
    models: [],
    outputStyle: '',
    outputStyles: [],
  })
})

void test('passes the output style with the settings of the run', () => {
  assert.deepEqual(getClaudeArgs({ outputStyle: 'Explanatory' }).slice(-2), ['--settings', '{"outputStyle":"Explanatory"}'])
  assert.deepEqual(getClaudeArgs({ outputStyle: 'Explanatory', ultracode: true }).slice(-2), [
    '--settings',
    '{"ultracode":true,"outputStyle":"Explanatory"}',
  ])
  assert.equal(getClaudeArgs({ ultracode: true }).includes('--settings'), true)
  assert.equal(getClaudeArgs({}).includes('--settings'), false)
})

void test('starts a new CLI process when the output style of a run changes', () => {
  const prompt = { prompt: 'Say hello.', sessionId: '' }
  assert.notEqual(getSessionConfig({ ...prompt, outputStyle: 'Explanatory' }, '/work'), getSessionConfig(prompt, '/work'))
})
