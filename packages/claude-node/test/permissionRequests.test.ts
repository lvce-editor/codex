import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { PermissionRequest } from '../src/parts/HandleControlRequest/HandleControlRequest.ts'
import { getAllowedRules, isAllowResponse } from '../src/parts/GetAllowedRules/GetAllowedRules.ts'
import {
  allowAllEditsMode,
  assertPermissionAnswer,
  assertPermissionDecision,
  getPermissionFeedbackMessage,
  getPermissionResponse,
  getPermissionResult,
  permissionDeniedMessage,
} from '../src/parts/GetPermissionResponse/GetPermissionResponse.ts'
import { getEventToolResultIds, getToolResultIds, hasOnlyToolResultsOf } from '../src/parts/GetToolResultIds/GetToolResultIds.ts'
import { getPermissionDeniedMessage, handleControlRequest, isEditTool } from '../src/parts/HandleControlRequest/HandleControlRequest.ts'
import { matchesPermissionRule } from '../src/parts/MatchesPermissionRule/MatchesPermissionRule.ts'
import { parseControlRequest } from '../src/parts/ParseControlRequest/ParseControlRequest.ts'
import { parsePermissionSuggestion } from '../src/parts/ParsePermission/ParsePermission.ts'

const invalidDecision = /Invalid permission decision/

const noSuggestedRule = /suggested no permission rule/

const invalidFeedback = /Invalid permission feedback/

const invalidScope = /Invalid permission scope/

const editInput: Readonly<Record<string, unknown>> = { file_path: '/test/math.js', new_string: 'export const multiply = 1', old_string: '' }

const bashInput: Readonly<Record<string, unknown>> = { command: 'npm init -y --scope=@probe', description: 'Run npm init with @probe scope' }

// The suggestion of `claude -p --permission-prompt-tool stdio` 2.1.353 for
// `npm init -y --scope=@probe`.
const npmInitSuggestion: Readonly<Record<string, unknown>> = {
  behavior: 'allow',
  destination: 'localSettings',
  rules: [{ ruleContent: 'npm init *', toolName: 'Bash' }],
  type: 'addRules',
}

const permissionRequest = (toolName: string, input: Readonly<Record<string, unknown>>): Readonly<Record<string, unknown>> => ({
  request: { input, subtype: 'can_use_tool', tool_name: toolName, tool_use_id: 'tool-1' },
  request_id: 'request-1',
  type: 'control_request',
})

// Trimmed from `claude -p --permission-prompt-tool stdio` 2.1.353.
const bashRequest = {
  request: {
    decision_reason: 'This command requires approval',
    decision_reason_type: 'other',
    description: 'Run npm init with @probe scope',
    display_name: 'Bash',
    input: bashInput,
    permission_suggestions: [npmInitSuggestion],
    subtype: 'can_use_tool',
    tool_name: 'Bash',
    tool_use_id: 'tool-1',
  },
  request_id: 'request-1',
  type: 'control_request',
}

const getRequest = (event: unknown): PermissionRequest => {
  const action = handleControlRequest(event)
  assert.ok(action?.kind === 'permission')
  return action.request
}

const editRequest = getRequest(permissionRequest('Edit', editInput))

void test('asks the user for the permission of edit tools', () => {
  assert.deepEqual(editRequest, {
    input: editInput,
    permission: {
      description: '',
      filePath: '/test/math.js',
      input: editInput,
      requestId: 'request-1',
      suggestions: [],
      toolName: 'Edit',
      toolUseId: 'tool-1',
    },
    suggestions: [],
  })
})

void test('asks for permission of Write, MultiEdit and NotebookEdit too', () => {
  for (const toolName of ['Write', 'MultiEdit']) {
    const action = handleControlRequest(permissionRequest(toolName, { file_path: '/a.js' }))
    assert.equal(action?.kind, 'permission')
  }
  const notebook = handleControlRequest(permissionRequest('NotebookEdit', { new_source: 'x = 1', notebook_path: '/n.ipynb' }))
  assert.equal(notebook?.kind === 'permission' && notebook.request.permission.filePath, '/n.ipynb')
})

void test('asks for the permission of a Bash command with its description and suggested rules', () => {
  assert.deepEqual(getRequest(bashRequest), {
    input: bashInput,
    permission: {
      description: 'Run npm init with @probe scope',
      filePath: '',
      input: bashInput,
      requestId: 'request-1',
      suggestions: [{ destination: 'localSettings', rules: [{ ruleContent: 'npm init *', toolName: 'Bash' }], type: 'addRules' }],
      toolName: 'Bash',
      toolUseId: 'tool-1',
    },
    suggestions: [npmInitSuggestion],
  })
})

void test('asks for the permission of other tools such as WebFetch', () => {
  const request = getRequest({
    request: {
      description: 'https://example.com',
      input: { prompt: 'Summarize', url: 'https://example.com' },
      permission_suggestions: [
        { behavior: 'allow', destination: 'localSettings', rules: [{ ruleContent: 'domain:example.com', toolName: 'WebFetch' }], type: 'addRules' },
      ],
      subtype: 'can_use_tool',
      tool_name: 'WebFetch',
      tool_use_id: 'tool-2',
    },
    request_id: 'request-2',
    type: 'control_request',
  })
  assert.equal(request.permission.toolName, 'WebFetch')
  assert.equal(request.permission.description, 'https://example.com')
  assert.deepEqual(request.permission.suggestions[0]?.rules, [{ ruleContent: 'domain:example.com', toolName: 'WebFetch' }])
})

void test('uses the description of the Bash input when the request has none', () => {
  assert.equal(getRequest(permissionRequest('Bash', bashInput)).permission.description, 'Run npm init with @probe scope')
  assert.equal(getRequest(permissionRequest('Bash', { command: 'ls' })).permission.description, '')
})

void test('parses the suggestions of a request, ignoring invalid ones', () => {
  const request = parseControlRequest({ ...bashRequest, request: { ...bashRequest.request, permission_suggestions: [npmInitSuggestion, 'x', null] } })
  assert.deepEqual(request?.permissionSuggestions, [npmInitSuggestion])
  assert.deepEqual(parseControlRequest(permissionRequest('Bash', bashInput))?.permissionSuggestions, [])
})

void test('shows only the allow rules of a suggestion', () => {
  assert.deepEqual(parsePermissionSuggestion({ ...npmInitSuggestion, behavior: 'deny' }), {
    destination: 'localSettings',
    rules: [],
    type: 'addRules',
  })
  assert.deepEqual(parsePermissionSuggestion({ destination: 'session', directories: ['/tmp'], type: 'addDirectories' }), {
    destination: 'session',
    rules: [],
    type: 'addDirectories',
  })
  assert.deepEqual(parsePermissionSuggestion({ ...npmInitSuggestion, rules: [{ toolName: 'Bash' }, { ruleContent: 'x' }, 'y'] }).rules, [
    { ruleContent: '', toolName: 'Bash' },
  ])
})

void test('knows the edit tools', () => {
  assert.equal(isEditTool('Edit'), true)
  assert.equal(isEditTool('NotebookEdit'), true)
  assert.equal(isEditTool('Bash'), false)
})

void test('allowing a tool call keeps its input', () => {
  const answer = assertPermissionAnswer(editRequest, 'allow')
  assert.deepEqual(getPermissionResult(editRequest, answer), { behavior: 'allow', updatedInput: editInput })
})

void test('allowing all edits switches the session to accept edits', () => {
  assert.deepEqual(getPermissionResult(editRequest, assertPermissionAnswer(editRequest, 'allowAll')), {
    behavior: 'allow',
    updatedInput: editInput,
    updatedPermissions: [{ destination: 'session', mode: allowAllEditsMode, type: 'setMode' }],
  })
  assert.equal(allowAllEditsMode, 'acceptEdits')
})

void test('allowing a Bash command always sends the suggested rules back', () => {
  const request = getRequest(bashRequest)
  assert.deepEqual(getPermissionResult(request, assertPermissionAnswer(request, 'allowAlways')), {
    behavior: 'allow',
    updatedInput: bashInput,
    updatedPermissions: [npmInitSuggestion],
  })
})

void test('allowing a Bash command always saves its rules to the chosen scope', () => {
  const request = getRequest(bashRequest)
  assert.deepEqual(getPermissionResult(request, assertPermissionAnswer(request, 'allowAlways', '', 'userSettings')), {
    behavior: 'allow',
    updatedInput: bashInput,
    updatedPermissions: [{ ...npmInitSuggestion, destination: 'userSettings' }],
  })
  assert.deepEqual(getPermissionResult(request, assertPermissionAnswer(request, 'allowAlways', '', 'projectSettings')), {
    behavior: 'allow',
    updatedInput: bashInput,
    updatedPermissions: [{ ...npmInitSuggestion, destination: 'projectSettings' }],
  })
})

void test('the scope is sent with the response line of "don\'t ask again" only', () => {
  const request = getRequest(bashRequest)
  const line = getPermissionResponse('request-1', request, assertPermissionAnswer(request, 'allowAlways', '', 'userSettings'))
  assert.deepEqual(JSON.parse(line).response.response.updatedPermissions, [{ ...npmInitSuggestion, destination: 'userSettings' }])
  assert.throws(() => assertPermissionAnswer(request, 'allow', '', 'userSettings'), invalidScope)
  assert.throws(() => assertPermissionAnswer(request, 'allowAlways', '', 'session'), invalidScope)
  assert.throws(() => assertPermissionAnswer(request, 'allowAlways', '', 42), invalidScope)
})

void test('denying an edit gives Claude a message', () => {
  assert.deepEqual(getPermissionResult(editRequest, assertPermissionAnswer(editRequest, 'deny')), {
    behavior: 'deny',
    message: permissionDeniedMessage,
  })
})

void test('denying another tool gives Claude the message of the CLI', () => {
  const request = getRequest(bashRequest)
  assert.deepEqual(getPermissionResult(request, assertPermissionAnswer(request, 'deny')), {
    behavior: 'deny',
    message: getPermissionDeniedMessage('Bash'),
  })
})

void test('telling Claude what to do instead denies the call with the feedback', () => {
  const request = getRequest(bashRequest)
  const answer = assertPermissionAnswer(request, 'deny', '  Use pnpm instead.  ')
  assert.deepEqual(answer, { decision: 'deny', feedback: 'Use pnpm instead.', scope: '' })
  assert.deepEqual(getPermissionResult(request, answer), { behavior: 'deny', message: getPermissionFeedbackMessage('Use pnpm instead.') })
  assert.equal(getPermissionFeedbackMessage('x').endsWith('To tell you how to proceed, the user said:\nx'), true)
  assert.deepEqual(getPermissionResult(editRequest, assertPermissionAnswer(editRequest, 'deny', ' ')), {
    behavior: 'deny',
    message: permissionDeniedMessage,
  })
})

void test('builds the control response line of a decision', () => {
  const line = getPermissionResponse('request-1', editRequest, assertPermissionAnswer(editRequest, 'allow'))
  assert.equal(line.endsWith('\n'), true)
  assert.deepEqual(JSON.parse(line), {
    response: { request_id: 'request-1', response: { behavior: 'allow', updatedInput: editInput }, subtype: 'success' },
    type: 'control_response',
  })
})

void test('accepts only known permission decisions', () => {
  assert.equal(assertPermissionDecision('allow'), 'allow')
  assert.equal(assertPermissionDecision('allowAll'), 'allowAll')
  assert.equal(assertPermissionDecision('allowAlways'), 'allowAlways')
  assert.equal(assertPermissionDecision('deny'), 'deny')
  assert.throws(() => assertPermissionDecision('maybe'), invalidDecision)
  assert.throws(() => assertPermissionDecision({ kind: 'allow' }), invalidDecision)
})

void test('rejects decisions that do not fit the tool call', () => {
  const bash = getRequest(bashRequest)
  const noSuggestions = getRequest(permissionRequest('Bash', bashInput))
  assert.throws(() => assertPermissionAnswer(bash, 'allowAll'), invalidDecision)
  assert.throws(() => assertPermissionAnswer(editRequest, 'allowAlways'), noSuggestedRule)
  assert.throws(() => assertPermissionAnswer(noSuggestions, 'allowAlways'), noSuggestedRule)
  assert.throws(() => assertPermissionAnswer(bash, 'allow', 'feedback'), invalidFeedback)
  assert.throws(() => assertPermissionAnswer(bash, 'deny', 42), invalidFeedback)
})

void test('matches Bash rules like the CLI', () => {
  const rule = { ruleContent: 'npm init *', toolName: 'Bash' }
  assert.equal(matchesPermissionRule(rule, 'Bash', { command: 'npm init -y --scope=@probe2' }), true)
  assert.equal(matchesPermissionRule(rule, 'Bash', { command: 'npm init' }), true)
  assert.equal(matchesPermissionRule(rule, 'Bash', { command: 'npm initialize' }), false)
  assert.equal(matchesPermissionRule(rule, 'Bash', { command: 'npm install' }), false)
  assert.equal(matchesPermissionRule(rule, 'Read', { command: 'npm init' }), false)
  assert.equal(matchesPermissionRule({ ruleContent: 'git status:*', toolName: 'Bash' }, 'Bash', { command: 'git status --short' }), true)
  assert.equal(matchesPermissionRule({ ruleContent: 'ls', toolName: 'Bash' }, 'Bash', { command: 'ls' }), true)
  assert.equal(matchesPermissionRule({ ruleContent: 'ls', toolName: 'Bash' }, 'Bash', { command: 'ls -la' }), false)
  assert.equal(matchesPermissionRule({ ruleContent: 'echo *.txt', toolName: 'Bash' }, 'Bash', { command: 'echo *.txt' }), true)
  assert.equal(matchesPermissionRule({ ruleContent: 'cat * | wc', toolName: 'Bash' }, 'Bash', { command: 'cat a.txt | wc' }), true)
  assert.equal(matchesPermissionRule({ ruleContent: '', toolName: 'Bash' }, 'Bash', { command: 'anything' }), true)
})

void test('matches WebFetch domain rules and other rules by path', () => {
  const rule = { ruleContent: 'domain:example.com', toolName: 'WebFetch' }
  assert.equal(matchesPermissionRule(rule, 'WebFetch', { url: 'https://example.com/a' }), true)
  assert.equal(matchesPermissionRule(rule, 'WebFetch', { url: 'https://other.com' }), false)
  assert.equal(matchesPermissionRule(rule, 'WebFetch', { url: 'not a url' }), false)
  assert.equal(matchesPermissionRule({ ruleContent: '/a.js', toolName: 'Read' }, 'Read', { file_path: '/a.js' }), true)
})

const controlResponse = (result: unknown, subtype = 'success'): unknown => ({
  response: { request_id: 'r', response: result, subtype },
  type: 'control_response',
})

const toolResult = (id: string): unknown => ({
  message: { content: [{ content: 'x', tool_use_id: id, type: 'tool_result' }], role: 'user' },
  type: 'user',
})

void test('reads the rules that a response saves', () => {
  const response = controlResponse
  const allowAlways = response({ behavior: 'allow', updatedInput: bashInput, updatedPermissions: [npmInitSuggestion] })
  assert.deepEqual(getAllowedRules(allowAlways), [{ ruleContent: 'npm init *', toolName: 'Bash' }])
  assert.deepEqual(getAllowedRules(response({ behavior: 'allow', updatedInput: bashInput })), [])
  assert.deepEqual(getAllowedRules(response({ behavior: 'deny', message: 'no', updatedPermissions: [npmInitSuggestion] })), [])
  assert.deepEqual(
    getAllowedRules(response({ behavior: 'allow', updatedPermissions: [{ destination: 'session', mode: 'acceptEdits', type: 'setMode' }] })),
    [],
  )
  assert.equal(isAllowResponse(allowAlways), true)
  assert.equal(isAllowResponse(response({ behavior: 'deny' })), false)
  assert.equal(isAllowResponse(response({ behavior: 'allow' }, 'error')), false)
  assert.equal(isAllowResponse(undefined), false)
})

void test('finds the scripted tool results of a turn', () => {
  const result = toolResult
  assert.deepEqual(getEventToolResultIds(result('tool-1')), ['tool-1'])
  assert.deepEqual(getEventToolResultIds({ message: { content: 'text', role: 'user' }, type: 'user' }), [])
  const lines = [JSON.stringify(result('tool-1')), 'not json', JSON.stringify({ type: 'result' })]
  assert.deepEqual([...getToolResultIds(lines)], ['tool-1'])
  assert.equal(hasOnlyToolResultsOf(result('tool-1'), ['tool-1']), true)
  assert.equal(hasOnlyToolResultsOf(result('tool-2'), ['tool-1']), false)
  assert.equal(hasOnlyToolResultsOf({ type: 'assistant' }, ['tool-1']), false)
})
