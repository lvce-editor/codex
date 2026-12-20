import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getCommandsResponse } from '../src/parts/GetCommandsResponse/GetCommandsResponse.ts'
import { maximumCommands, parseCommands } from '../src/parts/ParseCommands/ParseCommands.ts'

void test('reads the commands of the initialize response of Claude CLI 2.1.352', () => {
  assert.deepEqual(
    parseCommands([
      {
        argumentHint: '<optional custom summarization instructions>',
        builtin: true,
        description: 'Free up context by summarizing the conversation so far',
        hostLineRunsOwn: true,
        name: 'compact',
      },
      {
        argumentHint: '',
        description: 'Render the morning brief.\nUse only when asked. (claude.ai sync)',
        descriptionEnding: ' (claude.ai sync)',
        name: 'morning',
        source: 'synced',
      },
      {
        argumentHint: '',
        description: 'Review a pull request (user)',
        descriptionEnding: ' (user)',
        name: 'review-pr',
        source: 'user',
      },
      {
        argumentHint: '[issue description]',
        builtin: true,
        description: 'Enable debug logging for this session and help diagnose issues',
        menuDescription: 'Turn on debug logging and investigate problems',
        name: 'debug',
      },
      {
        argumentHint: '',
        description: 'A plugin command',
        name: 'plugin:command',
      },
    ]),
    [
      {
        argumentHint: '<optional custom summarization instructions>',
        description: 'Free up context by summarizing the conversation so far',
        name: 'compact',
        source: '',
      },
      { argumentHint: '', description: 'Render the morning brief. Use only when asked.', name: 'morning', source: 'claude.ai sync' },
      { argumentHint: '', description: 'Review a pull request', name: 'review-pr', source: 'user' },
      { argumentHint: '[issue description]', description: 'Turn on debug logging and investigate problems', name: 'debug', source: '' },
      { argumentHint: '', description: 'A plugin command', name: 'plugin:command', source: '' },
    ],
  )
})

void test('leaves out invalid, internal and duplicate commands', () => {
  assert.deepEqual(parseCommands(undefined), [])
  assert.deepEqual(parseCommands({ name: 'compact' }), [])
  assert.deepEqual(
    parseCommands([
      null,
      'compact',
      { description: 'No name' },
      { name: 'two words' },
      { name: '/slash' },
      { name: '__remote-workflow' },
      { name: 'clear' },
      { description: 'Second', name: 'clear' },
    ]),
    [{ argumentHint: '', description: '', name: 'clear', source: '' }],
  )
  const many = Array.from({ length: maximumCommands + 5 }, (_, index) => ({ name: `command-${index}` }))
  assert.equal(parseCommands(many).length, maximumCommands)
})

const response = (body: unknown): unknown => ({ response: body, type: 'control_response' })

void test('reads the control response to the initialize request', () => {
  assert.equal(getCommandsResponse({ type: 'system' }, 'r1'), undefined)
  assert.equal(getCommandsResponse(response({ request_id: 'other', subtype: 'success' }), 'r1'), undefined)
  assert.deepEqual(getCommandsResponse(response({ request_id: 'r1', response: { commands: [{ name: 'init' }] }, subtype: 'success' }), 'r1'), {
    commands: [{ argumentHint: '', description: '', name: 'init', source: '' }],
    error: '',
    models: [],
  })
  assert.deepEqual(getCommandsResponse(response({ request_id: 'r1', subtype: 'success' }), 'r1'), { commands: [], error: '', models: [] })
  assert.deepEqual(getCommandsResponse(response({ error: 'Not logged in', request_id: 'r1', subtype: 'error' }), 'r1'), {
    commands: [],
    error: 'Not logged in',
    models: [],
  })
  assert.deepEqual(getCommandsResponse(response({ request_id: 'r1', subtype: 'error' }), 'r1'), {
    commands: [],
    error: 'The Claude CLI could not list its commands.',
    models: [],
  })
})
