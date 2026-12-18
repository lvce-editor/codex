import type { MockOutputLine } from '../MockClaudeOutput/MockClaudeOutput.ts'

export const getScriptedLines = (events: readonly unknown[], sessionId: string, delayMs: number): readonly MockOutputLine[] => {
  const lines: MockOutputLine[] = []
  for (const event of events) {
    if (typeof event === 'string') {
      lines.push({ delayMs, line: event })
    } else if (event && typeof event === 'object') {
      lines.push({
        delayMs,
        // Like the CLI, control requests have no session.
        line: JSON.stringify('type' in event && event.type === 'control_request' ? event : { session_id: sessionId, ...event }),
      })
    } else {
      // The original CLI waits before skipping an unknown event.
      lines.push({ delayMs, line: '' })
    }
  }
  return lines
}
