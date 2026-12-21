/**
The id of the request that reads the context usage of the CLI. Each process
answers only this one request.
*/
export const contextUsageRequestId = 'context-usage'

/**
The get_context_usage control request of the stream-json input, which the
Claude Code VS Code extension sends for its Context usage dialog. The CLI
answers with the tokens of each part of the context window, without asking the
model.

Like the mcp_status request, it follows an initialize request, as the Claude
Agent SDK sends it when it starts the CLI.
*/
export const getContextUsageRequest = (requestId: string): string =>
  `${JSON.stringify({
    request: { subtype: 'initialize' },
    request_id: `${requestId}-initialize`,
    type: 'control_request',
  })}\n${JSON.stringify({
    request: { subtype: 'get_context_usage' },
    request_id: requestId,
    type: 'control_request',
  })}\n`
