import type { MockOutputLine } from '../MockClaudeOutput/MockClaudeOutput.ts'
import { mockMessageId } from '../MockClaudeOutput/MockClaudeOutput.ts'

export const getTextStreamLines = (
  chunks: readonly string[],
  sessionId: string,
  delayMs: number,
): readonly MockOutputLine[] => {
  const messageId = mockMessageId
  return [
    {
      delayMs: 0,
      line: JSON.stringify({
        event: { message: { id: messageId }, type: 'message_start' },
        session_id: sessionId,
        type: 'stream_event',
      }),
    },
    {
      delayMs: 0,
      line: JSON.stringify({
        event: {
          content_block: { text: '', type: 'text' },
          index: 0,
          type: 'content_block_start',
        },
        session_id: sessionId,
        type: 'stream_event',
      }),
    },
    ...chunks.map((chunk) => ({
      delayMs,
      line: JSON.stringify({
        event: {
          delta: { text: chunk, type: 'text_delta' },
          index: 0,
          type: 'content_block_delta',
        },
        session_id: sessionId,
        type: 'stream_event',
      }),
    })),
  ]
}
