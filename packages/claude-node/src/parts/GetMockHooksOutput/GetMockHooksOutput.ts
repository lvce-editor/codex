import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import { getControlRequestId } from '../GetControlRequestId/GetControlRequestId.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
Returns what the mock CLI writes for a get_hooks_listing control request on
stdin: the control response with the hooks of the mock data. Returns undefined
when the input has no such request.
*/
export const getMockHooksOutput = (data: Readonly<MockClaudeData>, input: string): string | undefined => {
  const requestId = getControlRequestId(input, 'get_hooks_listing')
  if (requestId === undefined) {
    return undefined
  }
  const response = data.hooksError
    ? { error: data.hooksError, request_id: requestId, subtype: 'error' }
    : {
        request_id: requestId,
        response: isRecord(data.hooks) ? data.hooks : { events: [], hooks: [] },
        subtype: 'success',
      }
  return `${JSON.stringify({ response, type: 'control_response' })}\n`
}
