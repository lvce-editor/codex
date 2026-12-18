import type { QuestionFormState } from '../QuestionForm/QuestionForm.ts'
import { getItemAt } from '../GetItemAt/GetItemAt.ts'

/**
Chooses an option of a question. A multiSelect question toggles it, other
questions replace their choice, like radio buttons.
*/
export const toggleQuestionOption = (form: Readonly<QuestionFormState>, questionIndex: number, optionIndex: number): QuestionFormState => {
  const question = getItemAt(form.pending.questions, questionIndex)
  // The index after the last option is the Other option.
  if (!question || optionIndex < 0 || optionIndex > question.options.length) {
    return form
  }
  const current = getItemAt(form.selected, questionIndex) || []
  let next: readonly number[]
  if (!question.multiSelect) {
    next = [optionIndex]
  } else if (current.includes(optionIndex)) {
    next = current.filter((index) => index !== optionIndex)
  } else {
    next = [...current, optionIndex].toSorted((a, b) => a - b)
  }
  return {
    ...form,
    selected: form.selected.map((value, index) => (index === questionIndex ? next : value)),
  }
}
