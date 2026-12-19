import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  allowAllEditsMode,
  assertPermissionDecision,
  getPermissionResponse,
  getPermissionResult,
  permissionDeniedMessage,
} from '../src/parts/GetPermissionResponse/GetPermissionResponse.ts'
import { getPermissionDeniedMessage, handleControlRequest } from '../src/parts/HandleControlRequest/HandleControlRequest.ts'

const invalidDecision = /Invalid permission decision/

const editInput: Readonly<Record<string, unknown>> = { file_path: '/test/math.js', new_string: 'export const multiply = 1', old_string: '' }

const permissionRequest = (toolName: string, input: Readonly<Record<string, unknown>>): Readonly<Record<string, unknown>> => ({
  request: { input, subtype: 'can_use_tool', tool_name: toolName, tool_use_id: 'tool-1' },
  request_id: 'request-1',
  type: 'control_request',
})

void test('asks the user for the permission of edit tools', () => {
  assert.deepEqual(handleControlRequest(permissionRequest('Edit', editInput)), {
    kind: 'permission',
    request: {
      input: editInput,
      permission: {
        filePath: '/test/math.js',
        input: editInput,
        requestId: 'request-1',
        toolName: 'Edit',
        toolUseId: 'tool-1',
      },
    },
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

void test('still denies tools that are not edits', () => {
  assert.deepEqual(handleControlRequest(permissionRequest('Bash', { command: 'ls' })), {
    kind: 'respond',
    response: `${JSON.stringify({
      response: {
        request_id: 'request-1',
        response: { behavior: 'deny', message: getPermissionDeniedMessage('Bash') },
        subtype: 'success',
      },
      type: 'control_response',
    })}\n`,
  })
})

void test('allowing an edit keeps its input', () => {
  assert.deepEqual(getPermissionResult(editInput, 'allow'), { behavior: 'allow', updatedInput: editInput })
})

void test('allowing all edits switches the session to accept edits', () => {
  assert.deepEqual(getPermissionResult(editInput, 'allowAll'), {
    behavior: 'allow',
    updatedInput: editInput,
    updatedPermissions: [{ destination: 'session', mode: allowAllEditsMode, type: 'setMode' }],
  })
  assert.equal(allowAllEditsMode, 'acceptEdits')
})

void test('denying an edit gives Claude a message', () => {
  assert.deepEqual(getPermissionResult(editInput, 'deny'), { behavior: 'deny', message: permissionDeniedMessage })
})

void test('builds the control response line of a decision', () => {
  const line = getPermissionResponse('request-1', editInput, 'allow')
  assert.equal(line.endsWith('\n'), true)
  assert.deepEqual(JSON.parse(line), {
    response: { request_id: 'request-1', response: { behavior: 'allow', updatedInput: editInput }, subtype: 'success' },
    type: 'control_response',
  })
})

void test('accepts only known permission decisions', () => {
  assert.equal(assertPermissionDecision('allow'), 'allow')
  assert.equal(assertPermissionDecision('allowAll'), 'allowAll')
  assert.equal(assertPermissionDecision('deny'), 'deny')
  assert.throws(() => assertPermissionDecision('maybe'), invalidDecision)
  assert.throws(() => assertPermissionDecision({ kind: 'allow' }), invalidDecision)
})
