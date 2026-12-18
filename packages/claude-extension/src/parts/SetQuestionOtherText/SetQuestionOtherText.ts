import type { QuestionFormState } from '../QuestionForm/QuestionForm.ts'

export const setQuestionOtherText = (form: Readonly<QuestionFormState>, questionIndex: number, text: string): QuestionFormState => {
  if (questionIndex < 0 || questionIndex >= form.otherTexts.length) {
    return form
  }
  return {
    ...form,
    otherTexts: form.otherTexts.map((value, index) => (index === questionIndex ? text : value)),
  }
}
