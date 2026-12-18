import type { Question, QuestionOption } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

const parseOption = (value: unknown): QuestionOption | undefined => {
  if (!isRecord(value)) {
    return undefined
  }
  const label = getString(value, 'label')
  return label ? { description: getString(value, 'description'), label } : undefined
}

const parseQuestion = (value: unknown): Question | undefined => {
  if (!isRecord(value)) {
    return undefined
  }
  const question = getString(value, 'question')
  const options = Array.isArray(value.options) ? value.options.map(parseOption) : []
  if (!question || options.length === 0 || options.some((option) => !option)) {
    return undefined
  }
  return {
    header: getString(value, 'header'),
    multiSelect: value.multiSelect === true,
    options: options.filter((option): option is QuestionOption => Boolean(option)),
    question,
  }
}

/**
The questions of the input of the AskUserQuestion tool, or an empty array when
the input is not valid.
*/
export const parseQuestions = (input: unknown): readonly Question[] => {
  if (!isRecord(input) || !Array.isArray(input.questions)) {
    return []
  }
  const questions = input.questions.map(parseQuestion)
  if (questions.length === 0 || questions.some((question) => !question)) {
    return []
  }
  return questions.filter((question): question is Question => Boolean(question))
}
