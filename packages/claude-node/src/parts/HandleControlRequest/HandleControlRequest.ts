import type { PendingPermission, PendingPlan, PendingQuestion } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getControlErrorResponse, getControlResponse } from '../GetControlResponse/GetControlResponse.ts'
import { parseControlRequest } from '../ParseControlRequest/ParseControlRequest.ts'
import { parsePermission } from '../ParsePermission/ParsePermission.ts'
import { parsePlan } from '../ParsePlan/ParsePlan.ts'
import { parseQuestions } from '../ParseQuestions/ParseQuestions.ts'

export const askUserQuestionTool = 'AskUserQuestion'

export const exitPlanModeTool = 'ExitPlanMode'

/**
The tools that change files. In manual mode they need the permission of the
user, and allowing all edits switches the session to accept edits mode.
*/
export const editTools: readonly string[] = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']

export const isEditTool = (toolName: string): boolean => editTools.includes(toolName)

/**
Questions that wait for the user, with the tool input that the answers are
added to.
*/
export interface QuestionRequest {
  readonly input: JsonRecord
  readonly question: PendingQuestion
}

/**
A plan that waits for the approval of the user, with the tool input that an
approval sends back.
*/
export interface PlanRequest {
  readonly input: JsonRecord
  readonly plan: PendingPlan
}

/**
A tool call that waits for the permission of the user, with the tool input that
an allowed call keeps and the permission updates, as the CLI suggested them,
that "Yes, and don't ask again" sends back.
*/
export interface PermissionRequest {
  readonly input: JsonRecord
  readonly permission: PendingPermission
  readonly suggestions: readonly JsonRecord[]
}

export type ControlRequestAction =
  | { readonly kind: 'permission'; readonly request: PermissionRequest }
  | { readonly kind: 'plan'; readonly request: PlanRequest }
  | { readonly kind: 'question'; readonly request: QuestionRequest }
  | { readonly kind: 'respond'; readonly response: string }

/**
Without --permission-prompt-tool, the Claude CLI denies tools that need a
permission with this message. The extension denies tools that the user does
not allow, such as a Bash command, in the same way, and a request without a
tool name right away.
*/
export const getPermissionDeniedMessage = (toolName: string): string =>
  `Claude requested permissions to use ${toolName}, but you haven't granted it yet.`

export const invalidQuestionsMessage = 'The questions could not be shown.'

/**
What to do about a control request of the Claude CLI: ask the user the
questions of the AskUserQuestion tool, ask the user to approve the plan of the
ExitPlanMode tool, ask the user to allow any other tool call, such as an edit or
a Bash command, or answer the request right away.
Returns undefined for other events.
*/
export const handleControlRequest = (event: unknown): ControlRequestAction | undefined => {
  const request = parseControlRequest(event)
  if (!request) {
    return undefined
  }
  const { input, permissionSuggestions, requestId, subtype, toolName, toolUseId } = request
  if (subtype !== 'can_use_tool') {
    return { kind: 'respond', response: getControlErrorResponse(requestId, `Unsupported control request: ${subtype || 'unknown'}`) }
  }
  if (toolName === exitPlanModeTool) {
    return { kind: 'plan', request: { input, plan: parsePlan(input, requestId, toolUseId) } }
  }
  if (!toolName) {
    return {
      kind: 'respond',
      response: getControlResponse(requestId, { behavior: 'deny', message: getPermissionDeniedMessage('this tool') }),
    }
  }
  if (toolName !== askUserQuestionTool) {
    return { kind: 'permission', request: { input, permission: parsePermission(request), suggestions: permissionSuggestions } }
  }
  const questions = parseQuestions(input)
  if (questions.length === 0) {
    return { kind: 'respond', response: getControlResponse(requestId, { behavior: 'deny', message: invalidQuestionsMessage }) }
  }
  return { kind: 'question', request: { input, question: { questions, requestId, toolUseId } } }
}
