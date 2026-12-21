/**
The id of the request that lists the MCP servers of the CLI. Each process
answers only this one request.
*/
export const mcpStatusRequestId = 'mcp-status'

/**
The mcp_status control request of the stream-json input, which the Claude Code
VS Code extension sends for its MCP servers dialog. The CLI answers with each
MCP server, its status and its tools, without asking the model.

The request follows an initialize request, like the Claude Agent SDK sends it
when it starts the CLI: the CLI connects its MCP servers while it answers
initialize, so mcp_status then reports whether each of them connected or
failed. Without it, a new process reports every server as pending.
*/
export const getMcpStatusRequest = (requestId: string): string =>
  `${JSON.stringify({
    request: { subtype: 'initialize' },
    request_id: `${requestId}-initialize`,
    type: 'control_request',
  })}\n${JSON.stringify({
    request: { subtype: 'mcp_status' },
    request_id: requestId,
    type: 'control_request',
  })}\n`
