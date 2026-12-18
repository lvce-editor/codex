import type { QuestionAnswers } from '../ClaudeTypes/ClaudeTypes.ts'
import type { QuestionFormState } from '../QuestionForm/QuestionForm.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'

/**
The answer of each question by its text, or an empty string for a question
without an answer. Several options are joined with ", ", like the Claude Code
VS Code extension does. The Other option contributes the typed text.
*/
export const getQuestionAnswerList = (form: Readonly<QuestionFormState>): readonly string[] =>
  form.pending.questions.map((question, questionIndex) =>
    (getItemAt(form.selected, questionIndex) || [])
      .map((optionIndex) => getItemAt(question.options, optionIndex)?.label ?? (getItemAt(form.otherTexts, questionIndex) || '').trim())
      .filter(Boolean)
      .join(', '),
  )

export const getQuestionAnswers = (form: Readonly<QuestionFormState>): QuestionAnswers => {
  const answers = getQuestionAnswerList(form)
  return Object.fromEntries(form.pending.questions.map((question, index) => [question.question, answers[index] || '']))
}
