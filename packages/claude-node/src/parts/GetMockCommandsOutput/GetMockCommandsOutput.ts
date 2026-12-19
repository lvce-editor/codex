import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

const getControlRequestId = (input: string, subtype: string): string | undefined => {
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
      getString(event.request, 'subtype') === subtype
    ) {
      return getString(event, 'request_id')
    }
  }
  return undefined
}

const getControlResponseLine = (response: unknown): string => `${JSON.stringify({ response, type: 'control_response' })}\n`

/**
Returns what the mock CLI writes for an initialize control request on stdin:
the control response with the commands, version and default model of the
mock data. Returns undefined when the input has no initialize request.
*/
export const getMockCommandsOutput = (data: Readonly<MockClaudeData>, input: string): string | undefined => {
  const requestId = getControlRequestId(input, 'initialize')
  if (requestId === undefined) {
    return undefined
  }
  if (data.commandsError) {
    return getControlResponseLine({ error: data.commandsError, request_id: requestId, subtype: 'error' })
  }
  return getControlResponseLine({
    request_id: requestId,
    response: {
      ...(data.commands && { commands: data.commands }),
      ...(data.version && { claude_code_version: data.version }),
      ...(data.defaultModel && { models: [{ resolvedModel: data.defaultModel, value: 'default' }] }),
    },
    subtype: 'success',
  })
}

/**
Returns what the mock CLI writes for an mcp_status control request on stdin:
the control response with the MCP servers of the mock data. Returns undefined
when the input has no mcp_status request.
*/
export const getMockMcpStatusOutput = (data: Readonly<MockClaudeData>, input: string): string | undefined => {
  const requestId = getControlRequestId(input, 'mcp_status')
  if (requestId === undefined) {
    return undefined
  }
  return getControlResponseLine({
    request_id: requestId,
    response: { mcpServers: data.mcpServers || [] },
    subtype: 'success',
  })
}

/**
Returns what the mock CLI writes for a control request line on stdin that
is not part of a prompt, or undefined for other lines.
*/
export const getMockControlRequestOutput = (data: Readonly<MockClaudeData>, line: string): string | undefined =>
  getMockCommandsOutput(data, line) ?? getMockMcpStatusOutput(data, line)
