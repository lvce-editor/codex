import type { QuestionFocusItem } from '../GetQuestionFocusItems/GetQuestionFocusItems.ts'
import type { QuestionFormState } from '../QuestionForm/QuestionForm.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { getQuestionFocusItems } from '../GetQuestionFocusItems/GetQuestionFocusItems.ts'

/**
The option that a number key chooses: the option with that number in the
question that holds the highlighted option. Options are numbered from 1, and
the Other option has the number after the last option. A number without an
option returns undefined, so the key does nothing.
*/
export const getQuestionNumberPick = (form: Readonly<QuestionFormState>, digit: number): QuestionFocusItem | undefined => {
  const item = getItemAt(getQuestionFocusItems(form.pending.questions), form.focusIndex)
  if (!item) {
    return undefined
  }
  const question = getItemAt(form.pending.questions, item.questionIndex)
  const optionIndex = digit - 1
  if (!question || !Number.isSafeInteger(optionIndex) || optionIndex < 0 || optionIndex > question.options.length) {
    return undefined
  }
  return { optionIndex, questionIndex: item.questionIndex }
}
