import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
The stream-json line that answers a control request of the Claude CLI.
*/
export const getControlResponse = (requestId: string, response: JsonRecord): string =>
  `${JSON.stringify({
    response: { request_id: requestId, response, subtype: 'success' },
    type: 'control_response',
  })}\n`

/**
The stream-json line that rejects a control request the extension does not
support. The CLI continues the turn.
*/
export const getControlErrorResponse = (requestId: string, error: string): string =>
  `${JSON.stringify({
    response: { error, request_id: requestId, subtype: 'error' },
    type: 'control_response',
  })}\n`
