import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import type {
  MockRunOutput,
  MockOutputLine,
} from '../MockClaudeOutput/MockClaudeOutput.ts'
import { getResumedSessionId } from '../GetResumedSessionId/GetResumedSessionId.ts'
import { getScriptedLines } from '../GetScriptedLines/GetScriptedLines.ts'
import { getTextStreamLines } from '../GetTextStreamLines/GetTextStreamLines.ts'
import { defaultSessionId } from '../MockClaudeOutput/MockClaudeOutput.ts'

/**
Returns what the mock CLI writes for a prompt run.
*/
export const getMockRunOutput = (
  data: Readonly<MockClaudeData>,
  cliArgs: readonly string[],
  input: string,
): MockRunOutput => {
  const prompt = input.trim()
  const resumed = getResumedSessionId(cliArgs)
  const sessionId = resumed || data.sessionId || defaultSessionId
  const chunks = data.chunks || [
    ...(resumed ? [`[resumed ${resumed}] `] : []),
    'Mock Claude received: ',
    prompt,
  ]
  const delayMs = data.delayMs ?? 0
  const lines: MockOutputLine[] = [
    {
      delayMs: 0,
      line: JSON.stringify({
        session_id: sessionId,
        subtype: 'init',
        type: 'system',
      }),
    },
    ...(data.events
      ? getScriptedLines(data.events, sessionId, delayMs)
      : getTextStreamLines(chunks, sessionId, delayMs)),
  ]
  const hang = Boolean(data.hang)
  const exitCode = data.exitCode || 0
  if (!hang && !exitCode && !data.events) {
    lines.push({
      delayMs: 0,
      line: JSON.stringify({
        is_error: Boolean(data.isError),
        result: data.resultText ?? chunks.join(''),
        session_id: sessionId,
        subtype: data.isError ? 'error_during_execution' : 'success',
        type: 'result',
      }),
    })
  }
  return {
    exitCode: hang ? 0 : exitCode,
    hang,
    lines,
    stderr: data.stderr || '',
  }
}
