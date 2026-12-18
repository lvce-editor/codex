import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import type { MockRunOutput, MockOutputLine } from '../MockClaudeOutput/MockClaudeOutput.ts'
import { getPromptFromInput } from '../GetPromptFromInput/GetPromptFromInput.ts'
import { getResumedSessionId } from '../GetResumedSessionId/GetResumedSessionId.ts'
import { getScriptedLines } from '../GetScriptedLines/GetScriptedLines.ts'
import { getTextStreamLines } from '../GetTextStreamLines/GetTextStreamLines.ts'
import { defaultSessionId, mockMessageId } from '../MockClaudeOutput/MockClaudeOutput.ts'

const getArgument = (args: readonly string[], name: string): string => {
  const index = args.indexOf(name)
  return index === -1 ? '' : args[index + 1] || ''
}

const getResumeLabel = (resumed: string, resumeSessionAt: string, forked: boolean): string => {
  if (!resumed) {
    return ''
  }
  if (!forked) {
    return `[resumed ${resumed}] `
  }
  return resumeSessionAt ? `[forked ${resumed} at ${resumeSessionAt}] ` : `[forked ${resumed}] `
}

/**
The uuid of the assistant message that answers a prompt of the mock CLI.
*/
export const getMockReplyId = (promptId: string): string => `mock-reply-${promptId || '1'}`

/**
Returns what the mock CLI writes for a prompt run.
*/
export const getMockRunOutput = (data: Readonly<MockClaudeData>, cliArgs: readonly string[], input: string): MockRunOutput => {
  const { prompt, promptId } = cliArgs.includes('--input-format') ? getPromptFromInput(input) : { prompt: input.trim(), promptId: '' }
  const resumed = getResumedSessionId(cliArgs)
  const forked = cliArgs.includes('--fork-session')
  const resumeSessionAt = getArgument(cliArgs, '--resume-session-at')
  // A fork continues in a new session.
  const sessionId = (resumed && (forked ? `${resumed}-fork` : resumed)) || data.sessionId || defaultSessionId
  const resumeLabel = getResumeLabel(resumed, resumeSessionAt, forked)
  const chunks = data.chunks || [...(resumeLabel ? [resumeLabel] : []), 'Mock Claude received: ', prompt]
  const delayMs = data.delayMs ?? 0
  // A run whose prompt contains failingPrompt exits with an error, like a CLI
  // that fails, while the other runs still succeed.
  const failed = Boolean(data.failingPrompt && prompt.includes(data.failingPrompt))
  const lines: MockOutputLine[] = [
    {
      delayMs: 0,
      line: JSON.stringify({
        session_id: sessionId,
        subtype: 'init',
        type: 'system',
      }),
    },
    ...(data.events ? getScriptedLines(data.events, sessionId, delayMs) : getTextStreamLines(chunks, sessionId, delayMs)),
  ]
  const hang = Boolean(data.hang)
  const exitCode = failed ? 1 : data.exitCode || 0
  if (!hang && !exitCode && !data.events) {
    // The complete message follows its streamed parts, with the uuid that it
    // has in the session.
    lines.push(
      {
        delayMs: 0,
        line: JSON.stringify({
          message: {
            content: [{ text: chunks.join(''), type: 'text' }],
            id: mockMessageId,
            role: 'assistant',
            type: 'message',
          },
          parent_tool_use_id: null,
          session_id: sessionId,
          type: 'assistant',
          uuid: getMockReplyId(promptId),
        }),
      },
      {
        delayMs: 0,
        line: JSON.stringify({
          is_error: Boolean(data.isError),
          result: data.resultText ?? chunks.join(''),
          session_id: sessionId,
          subtype: data.isError ? 'error_during_execution' : 'success',
          type: 'result',
        }),
      },
    )
  }
  return {
    exitCode: hang ? 0 : exitCode,
    hang,
    lines,
    stderr: failed ? data.stderr || 'The mock CLI failed.' : data.stderr || '',
  }
}

/**
Returns what the mock CLI writes for `--rewind-files`. Like the CLI, it writes
errors to stdout.
*/
export const getMockRewindOutput = (data: Readonly<MockClaudeData>, promptId: string): { readonly exitCode: number; readonly stdout: string } =>
  data.rewindError
    ? { exitCode: 1, stdout: `Error: Failed to rewind: ${data.rewindError}\n` }
    : { exitCode: 0, stdout: `Files rewound to state at message ${promptId}\n` }
