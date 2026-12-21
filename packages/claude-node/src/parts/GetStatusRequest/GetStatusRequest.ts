/**
The id of the initialize request of the Status panel.
*/
export const statusInitializeRequestId = 'status-initialize'

/**
The id of the mcp_status requests of the Status panel. A process can answer
it more than once while its MCP servers connect.
*/
export const statusMcpRequestId = 'status-mcp'

/**
One mcp_status control request of the stream-json input, which the Claude
Agent SDK sends for mcpServerStatus(). Unlike getMcpStatusRequest, it does not
start with an initialize request, so the Status panel can repeat it in the
same process while the MCP servers, such as the connectors of claude.ai,
connect.
*/
export const getStatusMcpRequest = (requestId: string): string =>
  `${JSON.stringify({
    request: { subtype: 'mcp_status' },
    request_id: requestId,
    type: 'control_request',
  })}\n`
