/**
The stream-json line that interrupts the current turn of the Claude CLI, like
the interrupt of the Claude Agent SDK. The CLI ends the turn with a result and
keeps running for the next prompt.
*/
export const getInterruptRequest = (requestId: string): string =>
  `${JSON.stringify({
    request: { subtype: 'interrupt' },
    request_id: requestId,
    type: 'control_request',
  })}\n`
