/**
The id of the initialize request that lists the commands of the CLI. Each
process answers only this one request.
*/
export const commandsRequestId = 'list-commands'

/**
The initialize control request of the stream-json input, which the Claude
Agent SDK sends when it starts the CLI. The CLI answers with its commands,
skills and custom commands, with their descriptions.
*/
export const getInitializeRequest = (requestId: string): string =>
  `${JSON.stringify({
    request: { subtype: 'initialize' },
    request_id: requestId,
    type: 'control_request',
  })}\n`
