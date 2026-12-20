/**
The id of the request that lists the hooks of the CLI. Each process answers
only this one request.
*/
export const hooksRequestId = 'list-hooks'

/**
The get_hooks_listing control request of the stream-json input, which the
Claude Code VS Code extension sends for its Hooks dialog. The CLI answers with
the hooks of its settings, grouped by event, without asking the model.
*/
export const getHooksListingRequest = (requestId: string): string =>
  `${JSON.stringify({
    request: { subtype: 'get_hooks_listing' },
    request_id: requestId,
    type: 'control_request',
  })}\n`
