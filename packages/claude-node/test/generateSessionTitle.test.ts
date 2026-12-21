import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getGenerateSessionTitleRequest } from '../src/parts/GetGenerateSessionTitleRequest/GetGenerateSessionTitleRequest.ts'
import { getGenerateSessionTitleResponse } from '../src/parts/GetGenerateSessionTitleResponse/GetGenerateSessionTitleResponse.ts'

void test('writes one generate_session_title control request line', () => {
  const line = getGenerateSessionTitleRequest('generate-session-title', 'Fix the login button')
  assert.ok(line.endsWith('\n'))
  assert.equal(line.indexOf('\n'), line.length - 1)
  assert.deepEqual(JSON.parse(line), {
    request: { description: 'Fix the login button', persist: false, subtype: 'generate_session_title' },
    request_id: 'generate-session-title',
    type: 'control_request',
  })
})

void test('reads the title of the success response of the CLI', () => {
  const event = {
    response: { request_id: 'generate-session-title', response: { title: 'Login button color' }, subtype: 'success' },
    type: 'control_response',
  }
  assert.deepEqual(getGenerateSessionTitleResponse(event, 'generate-session-title'), { error: '', title: 'Login button color' })
})

void test('reads an empty title when the CLI has none', () => {
  const event = {
    response: { request_id: 'generate-session-title', response: { title: null }, subtype: 'success' },
    type: 'control_response',
  }
  assert.deepEqual(getGenerateSessionTitleResponse(event, 'generate-session-title'), { error: '', title: '' })
})

void test('reads the error of an error response of the CLI', () => {
  const event = {
    response: {
      error: 'generate_session_title: description must be a string',
      request_id: 'generate-session-title',
      subtype: 'error',
    },
    type: 'control_response',
  }
  assert.deepEqual(getGenerateSessionTitleResponse(event, 'generate-session-title'), {
    error: 'generate_session_title: description must be a string',
    title: '',
  })
})

void test('uses a generic error when an error response has no message', () => {
  const event = {
    response: { request_id: 'generate-session-title', subtype: 'error' },
    type: 'control_response',
  }
  assert.equal(getGenerateSessionTitleResponse(event, 'generate-session-title')?.error, 'The Claude CLI could not generate a session title.')
})

void test('ignores other events and responses to other requests', () => {
  assert.equal(getGenerateSessionTitleResponse({ type: 'assistant' }, 'generate-session-title'), undefined)
  assert.equal(getGenerateSessionTitleResponse(null, 'generate-session-title'), undefined)
  const otherRequest = {
    response: { request_id: 'list-commands', response: { title: 'Other' }, subtype: 'success' },
    type: 'control_response',
  }
  assert.equal(getGenerateSessionTitleResponse(otherRequest, 'generate-session-title'), undefined)
})
