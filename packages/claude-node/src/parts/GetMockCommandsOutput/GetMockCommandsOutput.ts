import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

const getInitializeRequestId = (input: string): string | undefined => {
  for (const line of input.split('\n')) {
    let event: unknown
    try {
      event = JSON.parse(line)
    } catch {
      continue
    }
    if (
      isRecord(event) &&
      getString(event, 'type') === 'control_request' &&
      isRecord(event.request) &&
      getString(event.request, 'subtype') === 'initialize'
    ) {
      return getString(event, 'request_id')
    }
  }
  return undefined
}

/**
Returns what the mock CLI writes for an initialize control request on stdin:
the control response with the commands of the mock data. Returns undefined
when the input has no initialize request.
*/
export const getMockCommandsOutput = (data: Readonly<MockClaudeData>, input: string): string | undefined => {
  const requestId = getInitializeRequestId(input)
  if (requestId === undefined) {
    return undefined
  }
  const response = data.commandsError
    ? { error: data.commandsError, request_id: requestId, subtype: 'error' }
    : {
        request_id: requestId,
        response: {
          ...(data.commands && { commands: data.commands }),
          ...(data.models && { models: data.models }),
        },
        subtype: 'success',
      }
  return `${JSON.stringify({ response, type: 'control_response' })}\n`
}
