import type { PermissionDecision } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getControlResponse } from '../GetControlResponse/GetControlResponse.ts'

/**
The tool result when the user does not allow the edit. Claude continues the
turn without it.
*/
export const permissionDeniedMessage = 'The user declined to allow this edit.'

/**
The permission mode that "Yes, allow all edits this session" switches to, so
that later edits of the session need no permission.
*/
export const allowAllEditsMode = 'acceptEdits'

const permissionDecisions: readonly unknown[] = ['allow', 'allowAll', 'deny']

export const assertPermissionDecision = (decision: unknown): PermissionDecision => {
  if (permissionDecisions.includes(decision)) {
    return decision as PermissionDecision
  }
  throw new Error('Invalid permission decision.')
}

/**
The permission result of a tool that needs a permission, like the Claude Agent
SDK. An allowed tool keeps its input. Allowing all edits also switches the
permission mode of the session. A denied tool gets a message for Claude.
*/
export const getPermissionResult = (input: JsonRecord, decision: PermissionDecision): JsonRecord => {
  switch (decision) {
    case 'allow':
      return { behavior: 'allow', updatedInput: input }
    case 'allowAll':
      return {
        behavior: 'allow',
        updatedInput: input,
        updatedPermissions: [{ destination: 'session', mode: allowAllEditsMode, type: 'setMode' }],
      }
    default:
      return { behavior: 'deny', message: permissionDeniedMessage }
  }
}

/**
The control response line with the decision about a can_use_tool request of a
tool that needs a permission.
*/
export const getPermissionResponse = (requestId: string, input: JsonRecord, decision: PermissionDecision): string =>
  getControlResponse(requestId, getPermissionResult(input, decision))
