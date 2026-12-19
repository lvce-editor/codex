import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { parseControlRequest } from '../ParseControlRequest/ParseControlRequest.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

const getAnswersText = (answers: JsonRecord): string => {
  const parts: string[] = []
  for (const [question, answer] of Object.entries(answers)) {
    parts.push(`"${question}"="${typeof answer === 'string' ? answer : ''}"`)
  }
  return parts.join(', ')
}

export const planApprovedText = 'User has approved your plan. You can now start coding. Start with updating your todo list if applicable'

/**
The tool result of an approved plan, in the wording of claude 2.1.353.
*/
export const getPlanApprovedText = (planFilePath: string): string =>
  planFilePath
    ? `${planApprovedText}\n\nYour plan has been saved to: ${planFilePath}\nYou can refer back to it if needed during implementation.`
    : planApprovedText

/**
The tool result that the Claude CLI writes after the answer to a can_use_tool
control request, in the wording of claude 2.1.352. The mock CLI writes it
after the response, or undefined when the request was not for a tool.
*/
export const getMockControlResult = (requestEvent: unknown, responseEvent: unknown, sessionId: string): JsonRecord | undefined => {
  const request = parseControlRequest(requestEvent)
  if (!request || request.subtype !== 'can_use_tool' || !request.toolUseId) {
    return undefined
  }
  const response = isRecord(responseEvent) && isRecord(responseEvent.response) ? responseEvent.response : {}
  const result = isRecord(response.response) ? response.response : {}
  const allowed = getString(response, 'subtype') === 'success' && getString(result, 'behavior') === 'allow'
  const updatedInput = isRecord(result.updatedInput) ? result.updatedInput : {}
  const answers = isRecord(updatedInput.answers) ? updatedInput.answers : undefined
  let content: string
  if (!allowed) {
    content = getString(result, 'message') || getString(response, 'error') || 'Permission denied.'
  } else if (request.toolName === 'ExitPlanMode') {
    content = getPlanApprovedText(getString(updatedInput, 'planFilePath'))
  } else if (answers) {
    content = `Your questions have been answered: ${getAnswersText(answers)}. You can now continue with these answers in mind.`
  } else {
    content = 'Done.'
  }
  return {
    message: {
      content: [{ content, ...(!allowed && { is_error: true }), tool_use_id: request.toolUseId, type: 'tool_result' }],
      role: 'user',
    },
    parent_tool_use_id: null,
    session_id: sessionId,
    type: 'user',
  }
}
