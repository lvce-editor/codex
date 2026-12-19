/**
The id of the initialize request of the Status panel.
*/
export const statusInitializeRequestId = 'status-initialize'

/**
The id of the mcp_status requests of the Status panel. A process can answer
it more than once while its MCP servers connect.
*/
export const mcpStatusRequestId = 'status-mcp'

/**
The mcp_status control request of the stream-json input, which the Claude
Agent SDK sends for mcpServerStatus(). The CLI answers with its MCP servers
and whether each one is connected.
*/
export const getMcpStatusRequest = (requestId: string): string =>
  `${JSON.stringify({
    request: { subtype: 'mcp_status' },
    request_id: requestId,
    type: 'control_request',
  })}\n`
