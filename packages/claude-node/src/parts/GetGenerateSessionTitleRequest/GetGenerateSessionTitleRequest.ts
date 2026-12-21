/**
The id of the control request that asks the CLI for a session title. Each
process answers only this one request.
*/
export const generateSessionTitleRequestId = 'generate-session-title'

/**
The stream-json line that asks the Claude CLI for a short title for a chat,
such as the title that the Claude Code VS Code extension shows below its tab.
The CLI answers without asking the model for a turn. The title is not saved
in the transcript of the session, so the chat keeps it in its own record.
*/
export const getGenerateSessionTitleRequest = (requestId: string, description: string): string =>
  `${JSON.stringify({
    request: { description, persist: false, subtype: 'generate_session_title' },
    request_id: requestId,
    type: 'control_request',
  })}\n`
