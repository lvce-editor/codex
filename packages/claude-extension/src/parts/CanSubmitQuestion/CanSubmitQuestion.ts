import type { QuestionFormState } from '../QuestionForm/QuestionForm.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'
import { isOtherOption } from '../QuestionForm/QuestionForm.ts'

/**
Whether every question has an answer: a chosen option, or a chosen Other
option with text.
*/
export const canSubmitQuestion = (form: Readonly<QuestionFormState>): boolean =>
  !form.submitting &&
  form.pending.questions.every((_question, questionIndex) => {
    const selected = getItemAt(form.selected, questionIndex) || []
    if (selected.length === 0) {
      return false
    }
    const otherChosen = selected.some((optionIndex) => isOtherOption(form, questionIndex, optionIndex))
    return !otherChosen || Boolean((getItemAt(form.otherTexts, questionIndex) || '').trim())
  })
