import type { McpServerListing } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { parseMcpServers } from '../ParseMcpServers/ParseMcpServers.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const getMcpErrorListing = (error: string): McpServerListing => ({
  error,
  servers: [],
})

/**
Returns the MCP servers of the control response to the mcp_status request
with the given id, or undefined when the event is not that response.
*/
export const getMcpStatusResponse = (event: unknown, requestId: string): McpServerListing | undefined => {
  if (!isRecord(event) || getString(event, 'type') !== 'control_response' || !isRecord(event.response)) {
    return undefined
  }
  const { response } = event
  if (getString(response, 'request_id') !== requestId) {
    return undefined
  }
  if (getString(response, 'subtype') === 'error') {
    return getMcpErrorListing(getString(response, 'error') || 'The Claude CLI could not list its MCP servers.')
  }
  const body = isRecord(response.response) ? response.response : undefined
  return {
    error: '',
    servers: parseMcpServers(body?.mcpServers),
  }
}
