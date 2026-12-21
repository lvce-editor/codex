import type { PendingQuestion } from '../ClaudeTypes/ClaudeTypes.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'

/**
The answers the user is choosing for questions of the AskUserQuestion tool,
like the question card of the Claude Code VS Code extension.
*/
export interface QuestionFormState {
  // Whether the card is collapsed to its questions, without the options and
  // Submit answer, like the collapse button of the Claude Code VS Code
  // extension.
  readonly collapsed: boolean
  // The highlighted option for the arrow keys, counted over the options of
  // all questions, each followed by Other.
  readonly focusIndex: number
  // Whether a text field of an Other option has the focus.
  readonly otherFocused: boolean
  // The text typed for the Other option of each question.
  readonly otherTexts: readonly string[]
  readonly pending: PendingQuestion
  readonly runId: string
  // The chosen options of each question. The index after the last option is
  // the Other option.
  readonly selected: readonly (readonly number[])[]
  // Whether the answers are being sent.
  readonly submitting: boolean
}

export const otherOptionLabel = 'Other'

export const toggleQuestionCollapsedName = 'toggleQuestionCollapsed'

export const getQuestionCollapseLabel = (collapsed: boolean): string => (collapsed ? 'Expand the question' : 'Collapse the question')

export const questionCardSelector = '.ClaudeQuestion'

export const createQuestionForm = (runId: string, pending: Readonly<PendingQuestion>): QuestionFormState => ({
  collapsed: false,
  focusIndex: 0,
  otherFocused: false,
  otherTexts: pending.questions.map(() => ''),
  pending,
  runId,
  selected: pending.questions.map(() => []),
  submitting: false,
})

/**
Whether an option of a question is its Other option.
*/
export const isOtherOption = (form: Readonly<QuestionFormState>, questionIndex: number, optionIndex: number): boolean =>
  optionIndex === (getItemAt(form.pending.questions, questionIndex)?.options.length ?? -1)

export const getOtherInputName = (questionIndex: number): string => `questionOther:${questionIndex}`

export const getOtherInputSelector = (questionIndex: number): string => `[name="${getOtherInputName(questionIndex)}"]`
