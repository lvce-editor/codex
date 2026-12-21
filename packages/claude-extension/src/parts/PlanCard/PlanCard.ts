import type { PendingPlan, PlanDecision } from '../ClaudeTypes/ClaudeTypes.ts'
import type { PermissionModeId } from '../PermissionModes/PermissionModes.ts'
import { findPermissionMode } from '../FindPermissionMode/FindPermissionMode.ts'

export type PlanOptionId = 'acceptAuto' | 'acceptManual' | 'keepPlanning'

/**
A choice of the "Accept this plan?" card. Approving a plan switches to its
permission mode.
*/
export interface PlanOption {
  // A key hint, such as Esc for keep planning, or an empty string.
  readonly hint: string
  readonly id: PlanOptionId
  readonly label: string
  readonly permissionModeId: PermissionModeId | ''
}

/**
The choices of the "Accept this plan?" card of the Claude Code VS Code
extension.
*/
export const planOptions: readonly PlanOption[] = [
  { hint: '', id: 'acceptAuto', label: 'Yes, and use auto mode', permissionModeId: 'auto' },
  { hint: '', id: 'acceptManual', label: 'Yes, and manually approve edits', permissionModeId: 'manual' },
  { hint: 'Esc', id: 'keepPlanning', label: 'No, keep planning', permissionModeId: '' },
]

/**
Source lines of the plan, 0-based and inclusive, such as a list item or a code
block that was clicked in the plan.
*/
export interface PlanLineRange {
  readonly firstLine: number
  readonly lastLine: number
}

/**
A comment on lines of the plan. It is sent with the feedback, below the quoted
lines.
*/
export interface PlanComment extends PlanLineRange {
  readonly comment: string
  // The source text of the lines.
  readonly quote: string
}

/**
The plan that Claude waits for the approval of, with the choice being made.
*/
export interface PlanCardState {
  // The text of the comment field for the selected lines.
  readonly commentDraft: string
  // Whether the comment field has the focus.
  readonly commentFocused: boolean
  // The comments to send with the feedback, in the order they were added.
  readonly comments: readonly PlanComment[]
  // The text of "Tell Claude what to do instead".
  readonly feedback: string
  // Whether the feedback field has the focus.
  readonly feedbackFocused: boolean
  // The highlighted choice for the arrow keys, an index of planOptions.
  readonly focusIndex: number
  readonly pending: PendingPlan
  readonly runId: string
  // The lines of the plan to comment on, or null.
  readonly selection: PlanLineRange | null
  // Whether the decision is being sent.
  readonly submitting: boolean
}

export const planCardSelector = '.ClaudePlan'

export const planCardTitle = 'Accept this plan?'

export const planFeedbackName = 'planFeedback'

export const planFeedbackPlaceholder = 'Tell Claude what to do instead'

export const planCommentHint = 'Select text in the plan to add comments'

export const planCommentName = 'planComment'

export const planCommentPlaceholder = 'Add a comment'

export const planCommentSelector = '.ClaudePlanComment'

export const createPlanCard = (runId: string, pending: Readonly<PendingPlan>): PlanCardState => ({
  commentDraft: '',
  commentFocused: false,
  comments: [],
  feedback: '',
  feedbackFocused: false,
  focusIndex: 0,
  pending,
  runId,
  selection: null,
  submitting: false,
})

export const findPlanOption = (id: string): PlanOption | undefined => planOptions.find((option) => option.id === id)

/**
The decision to send for a choice: approving switches the Claude CLI to the
permission mode of the choice, otherwise Claude keeps planning.
*/
export const getPlanOptionDecision = (option: Readonly<PlanOption>): PlanDecision => {
  const mode = option.permissionModeId ? findPermissionMode(option.permissionModeId) : undefined
  return mode ? { kind: 'accept', permissionMode: mode.cliValue } : { kind: 'keepPlanning' }
}

export const getPlanOptionElementId = (id: PlanOptionId): string => `ClaudePlanOption-${id}`
