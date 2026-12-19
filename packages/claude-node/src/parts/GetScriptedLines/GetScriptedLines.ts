import type { MockOutputLine } from '../MockClaudeOutput/MockClaudeOutput.ts'

// A pause of the mock CLI before the next event, such as
// { type: 'mock_pause', delay_ms: 3000 }. It writes no line.
const mockPauseType = 'mock_pause'

const getPauseMs = (event: object): number | undefined => {
  if (!('type' in event) || event.type !== mockPauseType) {
    return undefined
  }
  const delay = 'delay_ms' in event ? event.delay_ms : 0
  return typeof delay === 'number' && delay > 0 ? delay : 0
}

export const getScriptedLines = (events: readonly unknown[], sessionId: string, delayMs: number): readonly MockOutputLine[] => {
  const lines: MockOutputLine[] = []
  let pauseMs = 0
  for (const event of events) {
    const pause = event && typeof event === 'object' ? getPauseMs(event) : undefined
    if (pause !== undefined) {
      pauseMs += pause
      continue
    }
    const lineDelayMs = delayMs + pauseMs
    pauseMs = 0
    if (typeof event === 'string') {
      lines.push({ delayMs: lineDelayMs, line: event })
    } else if (event && typeof event === 'object') {
      lines.push({
        delayMs: lineDelayMs,
        // Like the CLI, control requests have no session.
        line: JSON.stringify('type' in event && event.type === 'control_request' ? event : { session_id: sessionId, ...event }),
      })
    } else {
      // The original CLI waits before skipping an unknown event.
      lines.push({ delayMs: lineDelayMs, line: '' })
    }
  }
  return lines
}
