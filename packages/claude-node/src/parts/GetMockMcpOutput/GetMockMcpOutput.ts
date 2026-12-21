import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import { getControlRequestId } from '../GetControlRequestId/GetControlRequestId.ts'

/**
Returns what the mock CLI writes for an mcp_status control request on stdin:
the control response with the MCP servers of the mock data. Returns undefined
when the input has no such request.
*/
export const getMockMcpOutput = (data: Readonly<MockClaudeData>, input: string): string | undefined => {
  const requestId = getControlRequestId(input, 'mcp_status')
  if (requestId === undefined) {
    return undefined
  }
  const response = data.mcpStatusError
    ? { error: data.mcpStatusError, request_id: requestId, subtype: 'error' }
    : {
        request_id: requestId,
        response: { mcpServers: Array.isArray(data.mcpServers) ? data.mcpServers : [] },
        subtype: 'success',
      }
  return `${JSON.stringify({ response, type: 'control_response' })}\n`
}
