import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import { getControlRequestId } from '../GetControlRequestId/GetControlRequestId.ts'

/**
Returns what the mock CLI writes for an initialize control request on stdin:
the control response with the commands, version, models and output styles
of the mock data. Returns undefined when the input has no initialize request.
*/
export const getMockCommandsOutput = (data: Readonly<MockClaudeData>, input: string): string | undefined => {
  const requestId = getControlRequestId(input, 'initialize')
  if (requestId === undefined) {
    return undefined
  }
  const response = data.commandsError
    ? { error: data.commandsError, request_id: requestId, subtype: 'error' }
    : {
        request_id: requestId,
        response: {
          ...(data.commands && { commands: data.commands }),
          ...(data.version && { claude_code_version: data.version }),
          ...(data.models && { models: data.models }),
          ...(data.outputStyle && { output_style: data.outputStyle }),
          ...(data.outputStyles && { available_output_styles: data.outputStyles }),
        },
        subtype: 'success',
      }
  return `${JSON.stringify({ response, type: 'control_response' })}\n`
}
