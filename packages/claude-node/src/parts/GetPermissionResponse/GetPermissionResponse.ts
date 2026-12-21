import type { PermissionDecision } from '../ClaudeTypes/ClaudeTypes.ts'
import type { PermissionRequest } from '../HandleControlRequest/HandleControlRequest.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getControlResponse } from '../GetControlResponse/GetControlResponse.ts'
import { getPermissionDeniedMessage, isEditTool } from '../HandleControlRequest/HandleControlRequest.ts'

/**
The tool result when the user does not allow the edit. Claude continues the
turn without it.
*/
export const permissionDeniedMessage = 'The user declined to allow this edit.'

/**
The tool result when the user tells Claude what to do instead of the tool
call, in the wording of the Claude CLI. Claude continues the turn with it.
*/
export const getPermissionFeedbackMessage = (feedback: string): string =>
  `The user doesn't want to proceed with this tool use. The tool use was rejected (eg. if it was a file edit, the new_string was NOT written to the file). To tell you how to proceed, the user said:\n${feedback}`

/**
The permission mode that "Yes, allow all edits and deletes this session" switches to, so
that later edits of the session need no permission.
*/
export const allowAllEditsMode = 'acceptEdits'

const permissionDecisions: readonly unknown[] = ['allow', 'allowAll', 'allowAlways', 'deny']

/**
The destinations that "don't ask again" can save its rules to, in the order of
the scope menu of the permission card: this project (just you), this project
(shared) and all projects.
*/
export const permissionScopes: readonly string[] = ['localSettings', 'projectSettings', 'userSettings']

export const assertPermissionDecision = (decision: unknown): PermissionDecision => {
  if (permissionDecisions.includes(decision)) {
    return decision as PermissionDecision
  }
  throw new Error('Invalid permission decision.')
}

/**
A checked decision about a tool call, with what the user told Claude to do
instead, which only a denied call can have.
*/
export interface PermissionAnswer {
  readonly decision: PermissionDecision
  readonly feedback: string
  // The destination of the saved rules of "don't ask again", or an empty string
  // to keep the destinations that the CLI suggested.
  readonly scope: string
}

/**
Checks the decision of the view against the tool call: allowing all edits is
for edits only, and "don't ask again" needs the rules that the CLI suggested.
*/
export const assertPermissionAnswer = (
  request: Readonly<PermissionRequest>,
  decision: unknown,
  feedback: unknown = '',
  scope: unknown = '',
): PermissionAnswer => {
  const checked = assertPermissionDecision(decision)
  if (typeof feedback !== 'string' || (checked !== 'deny' && feedback.trim())) {
    throw new Error('Invalid permission feedback.')
  }
  if (typeof scope !== 'string' || (scope && (checked !== 'allowAlways' || !permissionScopes.includes(scope)))) {
    throw new Error('Invalid permission scope.')
  }
  if (checked === 'allowAll' && !isEditTool(request.permission.toolName)) {
    throw new Error('Invalid permission decision.')
  }
  if (checked === 'allowAlways' && request.suggestions.length === 0) {
    throw new Error('The CLI suggested no permission rule.')
  }
  return { decision: checked, feedback: feedback.trim(), scope }
}

const getDeniedMessage = (toolName: string, feedback: string): string => {
  if (feedback) {
    return getPermissionFeedbackMessage(feedback)
  }
  return isEditTool(toolName) ? permissionDeniedMessage : getPermissionDeniedMessage(toolName)
}

/**
The permission result of a tool that needs a permission, like the Claude Agent
SDK. An allowed tool keeps its input. Allowing all edits also switches the
permission mode of the session, and "don't ask again" sends the suggested
permission updates back, so that the CLI saves them, to the chosen scope when
the user chose one. A denied tool gets a message for Claude, with what the user
wants instead if they said it.
*/
export const getPermissionResult = (request: Readonly<PermissionRequest>, answer: Readonly<PermissionAnswer>): JsonRecord => {
  const { input } = request
  switch (answer.decision) {
    case 'allow':
      return { behavior: 'allow', updatedInput: input }
    case 'allowAll':
      return {
        behavior: 'allow',
        updatedInput: input,
        updatedPermissions: [{ destination: 'session', mode: allowAllEditsMode, type: 'setMode' }],
      }
    case 'allowAlways':
      return {
        behavior: 'allow',
        updatedInput: input,
        updatedPermissions: request.suggestions.map((suggestion) => (answer.scope ? { ...suggestion, destination: answer.scope } : suggestion)),
      }
    default:
      return { behavior: 'deny', message: getDeniedMessage(request.permission.toolName, answer.feedback) }
  }
}

/**
The control response line with the decision about a can_use_tool request of a
tool that needs a permission.
*/
export const getPermissionResponse = (requestId: string, request: Readonly<PermissionRequest>, answer: Readonly<PermissionAnswer>): string =>
  getControlResponse(requestId, getPermissionResult(request, answer))
