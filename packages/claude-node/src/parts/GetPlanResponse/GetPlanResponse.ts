import type { PlanDecision } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getControlResponse } from '../GetControlResponse/GetControlResponse.ts'

/**
The permission modes that approving a plan can switch to. The "Accept this
plan?" card of the Claude Code VS Code extension offers auto, and default to
approve edits manually.
*/
export const planPermissionModes: readonly string[] = ['acceptEdits', 'auto', 'default']

/**
The tool result when the user keeps planning. The CLI stays in plan mode and
Claude continues the turn.
*/
export const keepPlanningMessage =
  'The user wants to keep planning, so plan mode stays on. Continue planning without making changes, and present the revised plan with ExitPlanMode when it is ready.'

/**
The tool result when the user tells Claude what to do instead of the plan.
*/
export const getPlanFeedbackMessage = (feedback: string): string =>
  `The user did not approve the plan and said what to do instead:\n\n${feedback}\n\nPlan mode stays on. Revise the plan accordingly and present it with ExitPlanMode.`

export const assertPlanDecision = (decision: unknown): PlanDecision => {
  const value = decision as Partial<Record<string, unknown>> | null
  if (value?.kind === 'accept' && typeof value.permissionMode === 'string' && planPermissionModes.includes(value.permissionMode)) {
    return { kind: 'accept', permissionMode: value.permissionMode }
  }
  if (value?.kind === 'feedback' && typeof value.feedback === 'string' && value.feedback.trim()) {
    return { feedback: value.feedback.trim(), kind: 'feedback' }
  }
  if (value?.kind === 'keepPlanning') {
    return { kind: 'keepPlanning' }
  }
  throw new Error('Invalid plan decision.')
}

/**
The permission result of the ExitPlanMode tool, like the Claude Agent SDK. An
approved plan keeps the tool input, which must contain the plan, and switches
the permission mode of the session, so that Claude continues the turn outside
of plan mode. Otherwise the tool is denied and Claude keeps planning.
*/
export const getPlanResult = (input: JsonRecord, decision: Readonly<PlanDecision>): JsonRecord => {
  switch (decision.kind) {
    case 'accept':
      return {
        behavior: 'allow',
        updatedInput: input,
        updatedPermissions: [{ destination: 'session', mode: decision.permissionMode, type: 'setMode' }],
      }
    case 'feedback':
      return { behavior: 'deny', message: getPlanFeedbackMessage(decision.feedback) }
    default:
      return { behavior: 'deny', message: keepPlanningMessage }
  }
}

/**
The control response line with the decision about a can_use_tool request of
the ExitPlanMode tool.
*/
export const getPlanResponse = (requestId: string, input: JsonRecord, decision: Readonly<PlanDecision>): string =>
  getControlResponse(requestId, getPlanResult(input, decision))
