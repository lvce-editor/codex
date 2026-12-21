import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import { getControlRequestId } from '../GetControlRequestId/GetControlRequestId.ts'

/**
Returns what the mock CLI writes for a get_context_usage control request on
stdin: the control response with the context usage of the mock data. Returns
undefined when the input has no such request.
*/
export const getMockContextUsageOutput = (data: Readonly<MockClaudeData>, input: string): string | undefined => {
  const requestId = getControlRequestId(input, 'get_context_usage')
  if (requestId === undefined) {
    return undefined
  }
  const response = data.contextUsageError
    ? { error: data.contextUsageError, request_id: requestId, subtype: 'error' }
    : {
        request_id: requestId,
        response: data.contextUsage ?? { categories: [], maxTokens: 0, percentage: 0, totalTokens: 0 },
        subtype: 'success',
      }
  return `${JSON.stringify({ response, type: 'control_response' })}\n`
}
