import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getCommandsErrorList, getCommandsResponse } from '../src/parts/GetCommandsResponse/GetCommandsResponse.ts'
import { getMockCommandsOutput } from '../src/parts/GetMockCommandsOutput/GetMockCommandsOutput.ts'
import { parseModels } from '../src/parts/ParseModels/ParseModels.ts'

const opusModel = {
  description: 'For complex work and everyday tasks',
  displayName: 'Opus 5.5',
  resolvedModel: 'claude-opus-5-5',
  supportsEffort: true,
  value: 'opus',
}

void test('reads the models of the initialize response of Claude CLI 2.1.353', () => {
  assert.deepEqual(
    parseModels([
      {
        description: 'Opus 5.5 · For complex work and everyday tasks',
        displayName: 'Default (recommended)',
        resolvedModel: 'claude-opus-5-5',
        supportsEffort: true,
        value: 'default',
      },
      opusModel,
      { description: 'For your toughest challenges', displayName: 'Fable 5.2', resolvedModel: 'claude-fable-5-2', value: 'fable' },
    ]),
    [
      {
        description: 'Opus 5.5 · For complex work and everyday tasks',
        displayName: 'Default (recommended)',
        resolvedModel: 'claude-opus-5-5',
        value: 'default',
      },
      { description: 'For complex work and everyday tasks', displayName: 'Opus 5.5', resolvedModel: 'claude-opus-5-5', value: 'opus' },
      { description: 'For your toughest challenges', displayName: 'Fable 5.2', resolvedModel: 'claude-fable-5-2', value: 'fable' },
    ],
  )
})

void test('skips models without a value and lists each value once', () => {
  assert.deepEqual(
    parseModels([
      null,
      'opus',
      { displayName: 'No value', resolvedModel: 'claude-x-1-0' },
      { displayName: 'Blank', value: '  ' },
      opusModel,
      { ...opusModel, displayName: 'Opus again' },
    ]),
    [{ description: 'For complex work and everyday tasks', displayName: 'Opus 5.5', resolvedModel: 'claude-opus-5-5', value: 'opus' }],
  )
})

void test('reads no models when the response does not list them', () => {
  assert.deepEqual(parseModels(undefined), [])
  assert.deepEqual(parseModels('opus'), [])
})

void test('reads models with missing fields as empty strings', () => {
  assert.deepEqual(parseModels([{ value: 'haiku' }]), [{ description: '', displayName: '', resolvedModel: '', value: 'haiku' }])
})

void test('returns the models of the control response with the commands', () => {
  const event = {
    response: {
      request_id: 'list-commands',
      response: { commands: [{ argumentHint: '', description: 'Compact', name: 'compact' }], models: [opusModel] },
      subtype: 'success',
    },
    type: 'control_response',
  }
  const list = getCommandsResponse(event, 'list-commands')
  assert.ok(list)
  assert.equal(list.error, '')
  assert.equal(list.commands[0].name, 'compact')
  assert.deepEqual(list.models, [
    { description: 'For complex work and everyday tasks', displayName: 'Opus 5.5', resolvedModel: 'claude-opus-5-5', value: 'opus' },
  ])
})

void test('returns no models for an error response or an empty list', () => {
  assert.deepEqual(getCommandsErrorList('no CLI').models, [])
  const error = getCommandsResponse(
    { response: { error: 'boom', request_id: 'list-commands', subtype: 'error' }, type: 'control_response' },
    'list-commands',
  )
  assert.deepEqual(error, { commands: [], error: 'boom', models: [], outputStyle: '', outputStyles: [] })
})

void test('the mock CLI writes the models only when the mock data has them', () => {
  const input = JSON.stringify({ request: { subtype: 'initialize' }, request_id: 'list-commands', type: 'control_request' })
  const withModels = JSON.parse(getMockCommandsOutput({ models: [opusModel] }, input) ?? '')
  assert.deepEqual(withModels.response.response, { models: [opusModel] })
  const withoutModels = JSON.parse(getMockCommandsOutput({}, input) ?? '')
  assert.deepEqual(withoutModels.response.response, {})
  const withCommands = JSON.parse(getMockCommandsOutput({ commands: [] }, input) ?? '')
  assert.deepEqual(withCommands.response.response, { commands: [] })
})
