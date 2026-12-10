/**
The prompt as a stream-json user message for `--input-format stream-json`.
The CLI keeps the given uuid for the message in the session.
*/
export const getPromptInput = (prompt: string, promptId: string): string =>
  `${JSON.stringify({
    message: { content: prompt, role: 'user' },
    parent_tool_use_id: null,
    session_id: '',
    type: 'user',
    uuid: promptId,
  })}\n`
