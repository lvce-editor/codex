import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getHooksResponse } from '../src/parts/GetHooksResponse/GetHooksResponse.ts'
import { maximumHooks, parseHookEvents, parseHooks } from '../src/parts/ParseHooks/ParseHooks.ts'

// A get_hooks_listing control response of Claude CLI 2.1.353 for project
// settings with two PreToolUse hooks and a Stop hook.
const listing = {
  eventCatalog: [{ name: 'PreToolUse', summary: 'Before tool execution', supportsMatcher: true }],
  events: [
    { hookCount: 2, name: 'PreToolUse', summary: 'Before tool execution', supportsMatcher: true },
    { hookCount: 1, name: 'Stop', summary: 'Right before Claude concludes its response', supportsMatcher: false },
  ],
  hasBuiltInGuard: false,
  hooks: [
    {
      commandText: 'echo all',
      contentLabel: 'Command',
      displayText: 'echo all',
      editable: { config: { command: 'echo all', type: 'command' }, matcher: '' },
      event: 'PreToolUse',
      matcher: '',
      source: 'projectSettings',
      sourceLabel: 'Project settings (.claude/settings.json)',
      type: 'command',
    },
    {
      commandText: 'echo pre',
      contentLabel: 'Command',
      displayText: 'echo pre',
      event: 'PreToolUse',
      matcher: 'Bash',
      source: 'projectSettings',
      sourceLabel: 'Project settings (.claude/settings.json)',
      timeout: 5,
      type: 'command',
    },
    { displayText: 'echo stop', event: 'Stop', matcher: '', source: 'userSettings', type: 'command' },
  ],
  policy: { allDisabled: false, disabledByPolicy: false, managedOnly: false, pluginOnly: false, policyHookCount: 0 },
}

void test('reads the hooks of the get_hooks_listing response of Claude CLI 2.1.353', () => {
  assert.deepEqual(parseHookEvents(listing.events), [
    { name: 'PreToolUse', summary: 'Before tool execution' },
    { name: 'Stop', summary: 'Right before Claude concludes its response' },
  ])
  assert.deepEqual(parseHooks(listing.hooks), [
    { event: 'PreToolUse', matcher: '', source: 'Project settings (.claude/settings.json)', text: 'echo all', type: 'command' },
    { event: 'PreToolUse', matcher: 'Bash', source: 'Project settings (.claude/settings.json)', text: 'echo pre', type: 'command' },
    // Without a source label, the source is shown.
    { event: 'Stop', matcher: '', source: 'userSettings', text: 'echo stop', type: 'command' },
  ])
})

void test('skips malformed hooks and events and lists each event once', () => {
  assert.deepEqual(parseHooks(undefined), [])
  assert.deepEqual(parseHookEvents('PreToolUse'), [])
  assert.deepEqual(parseHookEvents([null, { name: '' }, { name: 'Stop' }, { name: 'Stop', summary: 'Again' }]), [{ name: 'Stop', summary: '' }])
  assert.deepEqual(parseHooks([null, 'echo', { displayText: 'no event' }, { commandText: 'npm test\n  --watch', event: 'PostToolUse' }]), [
    { event: 'PostToolUse', matcher: '', source: '', text: 'npm test --watch', type: '' },
  ])
  const many = Array.from({ length: maximumHooks + 5 }, (_, index) => ({ displayText: `hook ${index}`, event: 'Stop' }))
  assert.equal(parseHooks(many).length, maximumHooks)
})

void test('reads the hooks of the control response with the request id', () => {
  const event = { response: { request_id: 'list-hooks', response: listing, subtype: 'success' }, type: 'control_response' }
  assert.equal(getHooksResponse(event, 'other'), undefined)
  assert.equal(getHooksResponse({ type: 'assistant' }, 'list-hooks'), undefined)
  assert.equal(getHooksResponse(event, 'list-hooks')?.hooks.length, 3)
  assert.deepEqual(getHooksResponse({ response: { request_id: 'list-hooks', subtype: 'success' }, type: 'control_response' }, 'list-hooks'), {
    error: '',
    events: [],
    hooks: [],
  })
  assert.deepEqual(
    getHooksResponse({ response: { error: 'Unknown request', request_id: 'list-hooks', subtype: 'error' }, type: 'control_response' }, 'list-hooks'),
    { error: 'Unknown request', events: [], hooks: [] },
  )
  assert.deepEqual(getHooksResponse({ response: { request_id: 'list-hooks', subtype: 'error' }, type: 'control_response' }, 'list-hooks'), {
    error: 'The Claude CLI could not list its hooks.',
    events: [],
    hooks: [],
  })
})
