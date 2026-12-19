import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
The events that end a turn after an interrupt control request, in the format
of claude 2.1.353. The CLI keeps running and waits for the next prompt.
*/
export const getMockInterruptedEvents = (sessionId: string): readonly JsonRecord[] => [
  {
    message: { content: [{ text: '[Request interrupted by user]', type: 'text' }], role: 'user' },
    parent_tool_use_id: null,
    session_id: sessionId,
    type: 'user',
  },
  {
    is_error: true,
    session_id: sessionId,
    subtype: 'error_during_execution',
    type: 'result',
  },
]
