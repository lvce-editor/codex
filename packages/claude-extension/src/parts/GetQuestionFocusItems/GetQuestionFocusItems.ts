import type { Question } from '../ClaudeTypes/ClaudeTypes.ts'

export interface QuestionFocusItem {
  readonly optionIndex: number
  readonly questionIndex: number
}

/**
The options that the arrow keys move through: the options of each question,
each followed by its Other option.
*/
export const getQuestionFocusItems = (questions: readonly Question[]): readonly QuestionFocusItem[] =>
  questions.flatMap((question, questionIndex) =>
    Array.from({ length: question.options.length + 1 }, (_, optionIndex) => ({ optionIndex, questionIndex })),
  )
