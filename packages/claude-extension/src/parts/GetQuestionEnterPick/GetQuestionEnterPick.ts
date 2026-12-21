import type { QuestionFocusItem } from '../GetQuestionFocusItems/GetQuestionFocusItems.ts'
import type { QuestionFormState } from '../QuestionForm/QuestionForm.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { getQuestionFocusItems } from '../GetQuestionFocusItems/GetQuestionFocusItems.ts'

/**
The highlighted option that Enter chooses while no answer can be submitted
yet: an option of a single-select question that has no chosen option. Once
the question has a chosen option, Enter keeps that answer, and a multiSelect
question is never changed by Enter, which only submits.
*/
export const getQuestionEnterPick = (form: Readonly<QuestionFormState>): QuestionFocusItem | undefined => {
  const item = getItemAt(getQuestionFocusItems(form.pending.questions), form.focusIndex)
  if (!item) {
    return undefined
  }
  const question = getItemAt(form.pending.questions, item.questionIndex)
  if (!question || question.multiSelect) {
    return undefined
  }
  const selected = getItemAt(form.selected, item.questionIndex) || []
  return selected.length === 0 ? item : undefined
}
