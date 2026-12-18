import type { QuestionAnswers } from '../ClaudeTypes/ClaudeTypes.ts'
import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getControlResponse } from '../GetControlResponse/GetControlResponse.ts'

/**
The tool result when the user closes the questions without answering. Claude
continues the turn without the answers.
*/
export const questionCancelledMessage = 'The user declined to answer the questions.'

/**
The permission result of the AskUserQuestion tool, like the Claude Agent SDK:
the answers are added to the input of the tool, which reports them to Claude.
Without answers, the questions were cancelled and the tool is denied.
*/
export const getQuestionResult = (input: JsonRecord, answers: QuestionAnswers | null): JsonRecord =>
  answers ? { behavior: 'allow', updatedInput: { ...input, answers } } : { behavior: 'deny', message: questionCancelledMessage }

/**
The control response line with the answers of a can_use_tool request of the
AskUserQuestion tool.
*/
export const getQuestionResponse = (requestId: string, input: JsonRecord, answers: QuestionAnswers | null): string =>
  getControlResponse(requestId, getQuestionResult(input, answers))
